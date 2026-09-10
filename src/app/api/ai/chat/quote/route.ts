import { NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";
import { createQuote } from "@/lib/quote-service";
import { generatePdfToken } from "@/lib/quote-pdf-token";

const ChatQuoteSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(5000),
      })
    )
    .max(50)
    .optional(),
});

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);

  const rateLimit = checkRateLimit(`ai-chat-quote:${ip}`, RATE_LIMITS.chat);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/ai/chat/quote",
      details: { remaining: rateLimit.remaining },
    });
    return Response.json(
      { error: "Demasiadas solicitudes. Intenta más tarde." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const validation = ChatQuoteSchema.safeParse(body);

    if (!validation.success) {
      logSecurityEvent({
        type: "invalid_input",
        ip,
        path: "/api/ai/chat/quote",
        details: { errors: validation.error.flatten() },
      });
      return Response.json(
        { error: "Solicitud inválida" },
        { status: 400 }
      );
    }

    const { message, history } = validation.data;

    // Servicio detectado simple: buscamos keywords en el mensaje
    const msgLower = message.toLowerCase();
    let service = "other";
    if (
      msgLower.includes("woocommerce") ||
      msgLower.includes("tienda") ||
      msgLower.includes("catalogo") ||
      msgLower.includes("carrito")
    ) {
      service = "woocommerce";
    } else if (
      msgLower.includes("wordpress") ||
      msgLower.includes("wordpres")
    ) {
      service = "wordpress";
    } else if (msgLower.includes("laravel")) {
      service = "laravel";
    } else if (
      msgLower.includes("next.js") ||
      msgLower.includes("nextjs") ||
      msgLower.includes("saas")
    ) {
      service = "nextjs";
    }

    // Construimos el objeto de cotización con los campos obligatorios del schema
    const requestData: z.infer<typeof import("@/lib/quote-service").quoteRequestSchema> = {
      service,
      description: message,
      // features: undefined quitaria el error si es opcional, pero el schema lo tiene como nullable opcional
      features: undefined,
      hasDesign: "partial",
      designDetails: undefined,
      hostingOption: "none",
      hostingDetails: undefined,
      // budget y deadline son strings obligatorios según el schema
      budget: "5000", // valor por defecto, el usuario lo podrá ajustar después
      deadline: "30", // 30 días por defecto
      contact: {
        name: "",
        company: undefined,
        email: "usuario@ejemplo.com", // placeholder, el usuario lo completará después
        phone: undefined,
        telegram: undefined,
      },
    };

    let created;
    try {
      created = await createQuote(requestData, { source: "ai-chat" });
    } catch (err) {
      console.error("[AI Chat Quote] createQuote error:", err);
      return Response.json(
        { error: "No pude crear la cotización en este momento." },
        { status: 500 }
      );
    }

    // URL para descargar PDF con token firmado (el endpoint exige token o sesión admin)
    const pdfToken = generatePdfToken(created.quoteId);
    const pdfUrl = `/api/quote/pdf?id=${created.quoteId}&token=${pdfToken}`;

    return Response.json({
      success: true,
      quoteId: created.quoteId,
      quoteNumber: created.quoteNumber,
      estimate: created.estimate,
      pdfUrl,
      source: "ai-chat",
    });
  } catch (error) {
    console.error("[AI Chat Quote] Unexpected error:", error);
    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}