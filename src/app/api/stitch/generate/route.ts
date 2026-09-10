import { NextResponse } from "next/server";
import { z } from "zod";
import { persistDesignImage } from "@/services/design-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Vercel Hobby: max 60s. El endpoint NO espera a que Stitch termine —
// lanza la generación y retorna inmediatamente. El cliente recupera
// el diseño vía polling a /api/stitch/latest.
export const maxDuration = 60;

const GenerateDesignSchema = z.object({
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  features: z.string().optional(),
  service: z.string().optional(),
  projectId: z
    .string()
    .regex(/^[A-Za-z0-9-]+$/)
    .optional(),
  jobToken: z
    .string()
    .regex(/^[A-Za-z0-9-]{8,64}$/)
    .optional(),
  style: z.string().max(30).optional(),
  clientName: z.string().optional(),
  brandColors: z
    .object({
      primary: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      secondary: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    })
    .optional(),
});

const STYLE_PROMPTS: Record<string, string> = {
  moderno:
    "Visual style: dark modern theme, near-black background, violet-to-cyan gradient accents, glassmorphism cards, bold contemporary typography",
  corporativo:
    "Visual style: clean light corporate theme, white background, navy blue accents, generous whitespace, trustworthy professional layout, crisp sans-serif typography",
  vibrante:
    "Visual style: vibrant creative theme, bold saturated colors with warm orange-magenta accents, playful shapes, energetic hero, expressive typography",
};

function buildHomePrompt(
  description: string,
  features?: string,
  service?: string,
  style?: string,
  brandColors?: { primary: string; secondary: string; accent: string }
): string {
  const parts: string[] = [];

  parts.push(
    `Design ONE single high-quality modern HOME page (landing page only, NOT a full app, NOT multiple pages) for the following project:\n\n${description}`
  );

  if (features) {
    parts.push(`\n\nSections and features to showcase on this single home page:\n${features}`);
  }

  if (service) {
    const serviceMap: Record<string, string> = {
      wordpress: "WordPress website",
      woocommerce: "WooCommerce e-commerce store",
      laravel: "Laravel enterprise application",
      nextjs: "Next.js modern web application",
      fullstack: "Full-stack web application",
      ia: "AI-powered application with chatbot section",
      automatizacion: "Process automation service",
    };
    if (serviceMap[service]) {
      parts.push(`\n\nPlatform/tech: ${serviceMap[service]}`);
    }
  }

  parts.push(
    "\n\nScope (STRICT - home page only):" +
      "\n- Design ONLY the home/landing page as a single scrollable screen" +
      "\n- Include: navigation header, hero section, brief services/features preview, one social-proof block, CTA section, and footer" +
      "\n- Do NOT design dashboards, inner pages, login flows, or multi-screen apps" +
      "\n- Clean, modern UI with good whitespace" +
      "\n- Professional color palette, contemporary typography" +
      "\n- Conversion-focused, visually appealing" +
      "\n- Spanish language content"
  );

  if (style && STYLE_PROMPTS[style]) {
    parts.push(`\n\n${STYLE_PROMPTS[style]}`);
  }

  if (brandColors) {
    parts.push(
      `\n\nBrand color palette (MUST use these exact colors prominently):` +
        `\n- Primary: ${brandColors.primary} (use for main headings, buttons, key accents)` +
        `\n- Secondary: ${brandColors.secondary} (use for backgrounds, secondary sections)` +
        `\n- Accent: ${brandColors.accent} (use for CTAs, highlights, notifications)` +
        `\nApply these colors throughout the design. The primary color should be the most dominant.`
    );
  }

  return parts.join("");
}

function friendlyError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("auth") ||
    lower.includes("401") ||
    lower.includes("api key") ||
    lower.includes("unauthenticated")
  ) {
    return "API key de Stitch inválida o sin permisos. Revisa STITCH_API_KEY en .env.local";
  }
  if (lower.includes("429") || lower.includes("rate limit") || lower.includes("quota")) {
    return "Límite de la API de Stitch alcanzado. Espera unos minutos e intenta de nuevo.";
  }
  if (lower.includes("permission") || lower.includes("403")) {
    return "Sin permiso para usar la API de Stitch con esta key.";
  }
  if (lower.includes("not found") || lower.includes("404")) {
    return "Recurso de Stitch no encontrado. Intenta generar de nuevo.";
  }
  return message;
}

/**
 * Lanza la generación en Stitch SIN esperar resultado.
 * Devuelve { projectId } inmediatamente. El cliente recupera el diseño
 * haciendo polling a /api/stitch/latest con ese projectId.
 *
 * La generación de Stitch tarda 30-60s+. Si el serverless function
 * muere antes de que Stitch termine, el diseño queda guardado en el
 * proyecto de Stitch y se recupera por polling.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validationResult = GenerateDesignSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Descripción inválida: mínimo 10 caracteres." },
        { status: 400 }
      );
    }

    const { description, features, service, projectId, jobToken, style, brandColors } =
      validationResult.data;

    const apiKey = process.env.STITCH_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "STITCH_API_KEY no configurada. Agrega tu API key en .env.local",
        },
        { status: 500 }
      );
    }

    // Import dinamico para no romper el build si el SDK falla
    const { stitch } = await import("@google/stitch-sdk");
    const t0 = Date.now();

    // Reutilizar proyecto si ya existe (creado vía /api/stitch/start)
    const existingProjectId = projectId || process.env.STITCH_PROJECT_ID;
    const project = existingProjectId
      ? stitch.project(existingProjectId)
      : await stitch.createProject(
          `Home - ${service || "proyecto"} - ${Date.now()}`
        );
    console.log(
      `[Stitch API] Proyecto listo en ${Date.now() - t0}ms (id=${project.id}, reutilizado=${Boolean(existingProjectId)})`
    );

    const prompt = buildHomePrompt(description, features, service, style, brandColors);

    // ═══════════════════════════════════════════════════════════════
    // FIRE-AND-FORGET: lanzar generate() sin await.
    // Stitch recibe el HTTP request y empieza a trabajar en segundo
    // plano. El endpoint retorna YA con el projectId para que el
    // cliente haga polling a /api/stitch/latest.
    // ═══════════════════════════════════════════════════════════════
    console.log(`[Stitch API] Launching generate() fire-and-forget: projectId=${project.id}`);

    // Lanzar sin await — Stitch procesa en background
    project
      .generate(prompt, "DESKTOP", "GEMINI_3_FLASH")
      .then(async (screen) => {
        console.log(`[Stitch API] generate() completó: screen=${screen.id}`);
        // Intentar获取 la imagen y persistirla (best-effort)
        try {
          let stitchUrl: string | null = null;
          for (let i = 0; i < 3; i++) {
            try {
              stitchUrl = await screen.getImage();
              if (stitchUrl) break;
            } catch {
              await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
            }
          }
          if (stitchUrl) {
            await persistDesignImage(
              stitchUrl,
              jobToken || project.id,
              screen.id
            );
            console.log(`[Stitch API] Design persisted: screen=${screen.id}`);
          }
        } catch (e) {
          console.error("[Stitch API] Background persist failed:", e);
        }
      })
      .catch((err) => {
        console.error("[Stitch API] generate() failed:", err);
      })
      .finally(() => {
        // Cerrar conexión SDK después de un delay para dar tiempo
        // a que termine el proceso
        setTimeout(() => {
          stitch.close().catch(() => {});
        }, 5000);
      });

    // Retornar INMEDIATAMENTE con el projectId para polling
    return NextResponse.json({
      status: "generating",
      projectId: project.id,
      message: "Diseño en proceso. El cliente puede ver el resultado haciendo polling.",
    });
  } catch (error) {
    console.error("[Stitch API] Error:", error);

    const message =
      error instanceof Error ? error.message : "Error al generar el diseño";

    return NextResponse.json({ error: friendlyError(message) }, { status: 500 });
  }
}
