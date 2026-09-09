import { NextResponse } from "next/server";
import { z } from "zod";

const GenerateDesignSchema = z.object({
  description: z.string().min(10),
  features: z.string().optional(),
  service: z.string().optional(),
});

const variantLabels = [
  "Diseño Limpio y Moderno",
  "Diseño Creativo e Innovador",
  "Diseño Profesional y Corporativo",
];

function buildPrompt(
  description: string,
  features?: string,
  service?: string
): string {
  const parts: string[] = [];

  parts.push(
    `Design a high-quality, modern web application UI for the following project:\n\n${description}`
  );

  if (features) {
    parts.push(`\n\nRequired features and sections:\n${features}`);
  }

  if (service) {
    const serviceMap: Record<string, string> = {
      wordpress: "WordPress website or blog",
      woocommerce: "WooCommerce e-commerce store",
      laravel: "Laravel enterprise application",
      nextjs: "Next.js modern web application",
      fullstack: "Full-stack web application",
      ia: "AI-powered application with chatbot interface",
      automatizacion: "Process automation dashboard",
    };
    if (serviceMap[service]) {
      parts.push(`\n\nPlatform/tech: ${serviceMap[service]}`);
    }
  }

  parts.push(
    "\n\nRequirements:\n- Clean, modern UI with good whitespace\n- Responsive design that works on desktop and mobile\n- Use a professional color palette\n- Include a navigation header, main content area, and footer\n- Use contemporary typography\n- Make it visually appealing and conversion-focused\n- Spanish language content"
  );

  return parts.join("");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validationResult = GenerateDesignSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { description, features, service } = validationResult.data;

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

    const { Stitch } = await import("@google/stitch-sdk");
    const sdk = new Stitch({ apiKey });

    const projectTitle = `Cotización - ${service || "proyecto"} - ${Date.now()}`;
    const project = await sdk.createProject(projectTitle);

    const prompt = buildPrompt(description, features, service);

    // Generate the base screen (desktop)
    const baseScreen = await project.generate(prompt, "DESKTOP");

    // Generate 3 variants from the base screen
    const variants = await baseScreen.variants(
      "Create 3 different visual design approaches: one clean/minimal, one creative/bold, one professional/corporate",
      {
        variantCount: 3,
        creativeRange: "EXPLORE",
        aspects: ["LAYOUT", "COLOR_SCHEME", "IMAGES", "TEXT_FONT"],
      },
      "DESKTOP"
    );

    const results = await Promise.all(
      variants.map(async (variant, index) => {
        const desktopUrl = await variant.getImage();

        // Generate mobile version for each variant
        const mobileScreen = await variant.edit(
          "Adapt this design to mobile layout: stack elements vertically, use hamburger menu, optimize for touch targets, full-width sections",
          "MOBILE"
        );
        const mobileUrl = await mobileScreen.getImage();

        return {
          id: variant.id,
          label: variantLabels[index] || `Variante ${index + 1}`,
          desktopUrl,
          mobileUrl,
        };
      })
    );

    return NextResponse.json({ designs: results });
  } catch (error) {
    console.error("[Stitch API] Error:", error);

    const message =
      error instanceof Error ? error.message : "Error al generar diseños";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
