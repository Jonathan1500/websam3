import { NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";

const HOURLY_RATE = 75; // GTQ per hour

const serviceHourEstimates: Record<string, { min: number; max: number }> = {
  wordpress: { min: 20, max: 60 },
  woocommerce: { min: 40, max: 120 },
  plugin: { min: 30, max: 80 },
  tema: { min: 25, max: 70 },
  laravel: { min: 40, max: 150 },
  nextjs: { min: 40, max: 120 },
  fullstack: { min: 80, max: 300 },
  api: { min: 20, max: 80 },
  automatizacion: { min: 30, max: 100 },
  ia: { min: 40, max: 150 },
  mantenimiento: { min: 10, max: 40 },
  otro: { min: 20, max: 80 },
};

function estimateHours(
  service: string,
  features: string | null | undefined
): { min: number; max: number } {
  const base = serviceHourEstimates[service] || { min: 20, max: 80 };
  let multiplier = 1;

  if (features) {
    const featureCount = features.split(",").filter((f) => f.trim()).length;
    if (featureCount > 5) multiplier = 1.5;
    else if (featureCount > 3) multiplier = 1.25;
  }

  return {
    min: Math.round(base.min * multiplier),
    max: Math.round(base.max * multiplier),
  };
}

const quoteRequestSchema = z.object({
  service: z.string().min(1).max(50),
  description: z.string().min(20).max(5000),
  features: z.string().nullable().optional().refine(
    (val) => !val || val.length <= 2000,
    "Features text too long"
  ),
  hasDesign: z.enum(["yes", "no", "partial"]),
  designDetails: z.string().nullable().optional().refine(
    (val) => !val || val.length <= 2000,
    "Design details too long"
  ),
  designStyle: z.string().max(30).nullable().optional(),
  selectedDesign: z
    .object({
      id: z.string().max(100),
      label: z.string().max(200),
      desktopUrl: z.string().url().max(2000),
      mobileUrl: z.string().url().max(2000),
    })
    .nullable()
    .optional(),
  hostingOption: z.enum(["both", "domain", "hosting", "none"]),
  hostingDetails: z.string().nullable().optional().refine(
    (val) => !val || val.length <= 1000,
    "Hosting details too long"
  ),
  budget: z.string().min(1).max(100),
  deadline: z.string().min(1).max(100),
  contact: z.object({
    name: z.string().min(2).max(100).refine(
      (val) => /^[a-zA-ZáéíóúñÑ\s'-]+$/.test(val),
      "Name contains invalid characters"
    ),
    company: z.string().nullable().optional().refine(
      (val) => !val || val.length <= 200,
      "Company name too long"
    ),
    email: z.string().email().max(254).refine(
      (val) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val),
      "Invalid email format"
    ),
    phone: z.string().nullable().optional().refine(
      (val) => !val || /^[\d\s+\-()]{7,20}$/.test(val),
      "Invalid phone format"
    ),
    telegram: z.string().nullable().optional().refine(
      (val) => !val || /^[a-zA-Z0-9_]{3,32}$/.test(val),
      "Invalid Telegram username"
    ),
  }),
  files: z
    .array(
      z.object({
        name: z.string().max(255),
        size: z.number().max(10 * 1024 * 1024),
        type: z.string().refine(
          (val) => [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain",
          ].includes(val),
          "File type not allowed"
        ),
      })
    )
    .max(5)
    .optional(),
});

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);

  const rateLimit = checkRateLimit(`quote:${ip}`, RATE_LIMITS.quote);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/quote",
      details: { remaining: rateLimit.remaining },
    });
    return Response.json(
      { error: "Demasiadas solicitudes. Intenta de nuevo en una hora." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Cuerpo de solicitud inválido" },
      { status: 400 }
    );
  }

  const result = quoteRequestSchema.safeParse(body);
  if (!result.success) {
    const firstError = result.error.issues[0];
    return Response.json(
      { error: firstError?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const data = result.data;

  try {
    const supabase = await createServiceClient();

    const serviceMap: Record<string, string> = {
      wordpress: "wordpress",
      woocommerce: "woocommerce",
      plugin: "wordpress",
      tema: "wordpress",
      laravel: "laravel",
      nextjs: "nextjs",
      fullstack: "fullstack",
      api: "api",
      automatizacion: "automation",
      ia: "ai",
      mantenimiento: "maintenance",
      otro: "other",
    };

    const mappedService = serviceMap[data.service] || "other";

    const notes = [
      data.description,
      data.features ? `Funcionalidades: ${data.features}` : null,
      data.hasDesign === "yes"
        ? `Diseño proporcionado por el cliente${data.designDetails ? `: ${data.designDetails}` : ""}`
        : data.hasDesign === "no"
          ? "Necesita diseño"
          : data.designDetails
            ? `Diseño parcial: ${data.designDetails}`
            : "Diseño parcial",
      data.designStyle ? `Estilo base elegido: ${data.designStyle}` : null,
      data.selectedDesign
        ? `Diseño IA de referencia (${data.selectedDesign.label}): ${data.selectedDesign.desktopUrl}`
        : null,
      `Hosting: ${data.hostingOption}${data.hostingDetails ? ` - ${data.hostingDetails}` : ""}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .insert({
        name: data.contact.name,
        company: data.contact.company || null,
        email: data.contact.email,
        phone: data.contact.phone || null,
        telegram_username: data.contact.telegram?.replace("@", "") || null,
      })
      .select("id")
      .single();

    if (clientError) {
      console.error("Client insert error:", clientError);
      return Response.json(
        { error: "Error al crear el registro del cliente" },
        { status: 500 }
      );
    }

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        client_id: client.id,
        service: mappedService,
        budget_range: data.budget,
        deadline: null,
        status: "new",
        source: "web",
        notes,
      })
      .select("id")
      .single();

    if (leadError) {
      console.error("Lead insert error:", leadError);
      return Response.json(
        { error: "Error al crear el lead" },
        { status: 500 }
      );
    }

    const hoursEstimate = estimateHours(data.service, data.features);
    const priceMin = hoursEstimate.min * HOURLY_RATE;
    const priceMax = hoursEstimate.max * HOURLY_RATE;
    const avgTotal = Math.round((priceMin + priceMax) / 2);

    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .insert({
        lead_id: lead.id,
        status: "draft",
        subtotal: avgTotal,
        discount: 0,
        tax: 0,
        total: avgTotal,
        estimated_hours_min: hoursEstimate.min,
        estimated_hours_max: hoursEstimate.max,
        notes: `Presupuesto solicitado: ${data.budget} | Plazo: ${data.deadline}`,
        valid_until: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
      })
      .select("id, quote_number")
      .single();

    if (quoteError) {
      console.error("Quote insert error:", quoteError);
      return Response.json(
        { error: "Error al crear la cotización" },
        { status: 500 }
      );
    }

    await supabase.from("quote_items").insert({
      quote_id: quote.id,
      description: `Proyecto: ${data.service} - ${data.deadline}`,
      hours: Math.round((hoursEstimate.min + hoursEstimate.max) / 2),
      rate: HOURLY_RATE,
      amount: avgTotal,
    });

    return Response.json(
      {
        success: true,
        leadId: lead.id,
        quoteId: quote.id,
        quoteNumber: quote.quote_number,
        estimate: {
          hours_min: hoursEstimate.min,
          hours_max: hoursEstimate.max,
          price_min: priceMin,
          price_max: priceMax,
          currency: "GTQ" as const,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Quote submission error:", error);
    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
