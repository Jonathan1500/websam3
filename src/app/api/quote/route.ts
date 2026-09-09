import { NextRequest } from "next/server";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";
import { quoteRequestSchema, createQuote } from "@/lib/quote-service";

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
    console.error("Quote validation failed:", result.error.issues.map(i => ({path:i.path.join('.'), message:i.message})));
    return Response.json(
      { error: firstError?.message || "Datos inválidos", details: result.error.issues.map(i => ({path:i.path.join('.'), message:i.message})) },
      { status: 400 }
    );
  }

  try {
    const created = await createQuote(result.data);

    return Response.json(
      {
        success: true,
        leadId: created.leadId,
        quoteId: created.quoteId,
        quoteNumber: created.quoteNumber,
        estimate: created.estimate,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Quote submission error:", error);
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 }
    );
  }
}
