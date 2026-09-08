import { NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const quoteRequestSchema = z.object({
  service: z.string().min(1),
  description: z.string().min(20),
  features: z.string().nullable().optional(),
  hasDesign: z.enum(["yes", "no", "partial"]),
  designDetails: z.string().nullable().optional(),
  hostingOption: z.enum(["both", "domain", "hosting", "none"]),
  hostingDetails: z.string().nullable().optional(),
  budget: z.string().min(1),
  deadline: z.string().min(1),
  contact: z.object({
    name: z.string().min(2),
    company: z.string().nullable().optional(),
    email: z.string().email(),
    phone: z.string().nullable().optional(),
    telegram: z.string().nullable().optional(),
  }),
  files: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
      })
    )
    .max(5)
    .optional(),
});

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }

  if (entry.count >= 5) {
    return false;
  }

  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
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

    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .insert({
        lead_id: lead.id,
        status: "draft",
        subtotal: 0,
        discount: 0,
        tax: 0,
        total: 0,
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
      hours: 0,
      rate: 0,
      amount: 0,
    });

    return Response.json(
      {
        success: true,
        leadId: lead.id,
        quoteId: quote.id,
        quoteNumber: quote.quote_number,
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
