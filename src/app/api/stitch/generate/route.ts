import { NextResponse } from "next/server";
import { z } from "zod";
import { persistDesignImage } from "@/services/design-storage";
import { saveDesign } from "@/services/design-store";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Vercel Hobby max 60s. Stitch generate() con FLASH tarda 20-50s.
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
    "Dark modern theme, violet-to-cyan gradient accents, glassmorphism cards, bold typography",
  corporativo:
    "Clean light corporate theme, white background, navy blue accents, professional layout",
  vibrante:
    "Vibrant creative theme, bold saturated colors, warm orange-magenta accents, playful shapes",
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
    `Design a modern home page (landing page only) for: ${description}`
  );

  if (features) {
    parts.push(`Sections to include: ${features}`);
  }

  if (service) {
    const serviceMap: Record<string, string> = {
      wordpress: "WordPress website",
      woocommerce: "WooCommerce e-commerce store",
      laravel: "Laravel enterprise application",
      nextjs: "Next.js modern web application",
      fullstack: "Full-stack web application",
      ia: "AI-powered application with chatbot",
      automatizacion: "Process automation service",
    };
    if (serviceMap[service]) {
      parts.push(`Tech: ${serviceMap[service]}`);
    }
  }

  parts.push(
    "Scope: single scrollable home/landing page only. Include nav header, hero, features preview, CTA, footer. Clean modern UI, professional, conversion-focused. Spanish content."
  );

  if (style && STYLE_PROMPTS[style]) {
    parts.push(STYLE_PROMPTS[style]);
  }

  if (brandColors) {
    parts.push(
      `Use these colors: Primary ${brandColors.primary}, Secondary ${brandColors.secondary}, Accent ${brandColors.accent}`
    );
  }

  return parts.join("\n\n");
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

export async function POST(request: Request) {
  // Rate limit: cada diseño consume cuota real de la API de Stitch
  const ip = getClientIP(request);
  const rateLimit = checkRateLimit(`stitch:${ip}`, RATE_LIMITS.stitch);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/stitch/generate",
      details: { remaining: rateLimit.remaining },
    });
    return NextResponse.json(
      { error: "Demasiadas generaciones. Intenta de nuevo en una hora." },
      { status: 429 }
    );
  }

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

    const { stitch } = await import("@google/stitch-sdk");
    const t0 = Date.now();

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
    const t1 = Date.now();
    console.log(`[Stitch API] generate() starting: projectId=${project.id}`);
    console.log(`[Stitch API] Prompt: ${prompt.substring(0, 200)}...`);

    // Timeout interno: si Stitch no responde en 55s, devolver error
    // (Vercel Hobby mata la función a los 60s, dejamos 5s de margen)
    const homeScreen = await Promise.race([
      project.generate(prompt, "DESKTOP").then((screen) => {
        console.log(`[Stitch API] generate() completó en ${Date.now() - t1}ms, screen=${screen.id}`);
        return screen;
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => {
          console.log(`[Stitch API] generate() timeout after ${Date.now() - t1}ms`);
          reject(new Error("TIMEOUT_STITCH"));
        }, 55_000)
      ),
    ]);

    console.log(`[Stitch API] generate() listo en ${Date.now() - t1}ms, screen=${homeScreen.id}`);

    // Obtener imagen con reintentos
    let stitchUrl = null;
    for (let i = 0; i < 3; i++) {
      try {
        stitchUrl = await homeScreen.getImage();
        if (stitchUrl) break;
      } catch {
        await new Promise(r => setTimeout(r, 1000 * (i + 1)));
      }
    }
    if (!stitchUrl) throw new Error("No se pudo obtener la imagen del diseño");

    const finalUrl =
      (await persistDesignImage(
        stitchUrl,
        jobToken || project.id,
        homeScreen.id
      )) || stitchUrl;
    console.log(`[Stitch API] Total ${Date.now() - t0}ms (screen=${homeScreen.id})`);

    // Guardar metadata del diseño para la ruta pública /diseno/[id]
    const designId = await saveDesign({
      stitchScreenId: homeScreen.id,
      stitchProjectId: project.id,
      previewUrl: finalUrl,
      designUrl: stitchUrl,
      colors: brandColors || undefined,
      prompt: buildHomePrompt(description, features, service, style, brandColors),
      service,
      style,
    });

    const designs = [
      {
        id: homeScreen.id,
        label: "Diseño Home — Moderno y Profesional",
        desktopUrl: finalUrl,
        mobileUrl: finalUrl,
      },
    ];

    return NextResponse.json({ designs, designId });
  } catch (error) {
    console.error("[Stitch API] Error:", error);
    console.error("[Stitch API] Error name:", error instanceof Error ? error.name : "unknown");
    console.error("[Stitch API] Error stack:", error instanceof Error ? error.stack : "no stack");

    const message =
      error instanceof Error ? error.message : "Error al generar el diseño";

    // Timeout de Stitch: el cliente debe hacer polling
    if (message === "TIMEOUT_STITCH" || message.includes("timeout")) {
      console.log("[Stitch API] Returning 504 - Stitch timeout, client should poll");
      return NextResponse.json(
        { error: "La generación está tardando más de lo esperado. Espera un momento y el diseño aparecerá." },
        { status: 504 }
      );
    }

    return NextResponse.json({ error: friendlyError(message) }, { status: 500 });
  }
  // NO cerrar stitch client — AbortError al hacer close()
}
