import { NextRequest } from "next/server";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";
import { quoteRequestSchema, createQuote } from "@/lib/quote-service";
import { sendMessage, sendDocumentBuffer } from "@/telegram/bot";
import { generateQuotePDF, type QuotePDFData } from "@/lib/pdf-generator";
import { generatePdfToken } from "@/lib/quote-pdf-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// 4 inserts secuenciales a Supabase pueden tardar ~15-20s en Hobby
export const maxDuration = 30;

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

    // Notificar a Telegram admin si está configurado (no bloqueante)
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (adminChatId) {
      (async () => {
        try {
          const data = result.data;
          const msg = `🆕 <b>Nueva solicitud de cotización</b>\n\n` +
            `📄 #${created.quoteNumber}\n` +
            `👤 ${data.contact.name} ${data.contact.company ? `(${data.contact.company})` : ""}\n` +
            `✉️ ${data.contact.email}\n` +
            `📱 ${data.contact.phone || "N/A"}\n` +
            `🛠 Servicio: ${data.service}\n` +
            `💰 Presupuesto: ${data.budget || "No especificado"}\n` +
            `⏰ Plazo: ${data.deadline}\n` +
            (data.brandColors
              ? `🎨 Colores: ${data.brandColors.primary} | ${data.brandColors.secondary} | ${data.brandColors.accent}\n`
              : "") +
            `📝 Descripción: ${data.description.slice(0, 200)}${data.description.length > 200 ? "…" : ""}`;
          await sendMessage(Number(adminChatId), msg, { parse_mode: "HTML" });

          // Generar y enviar PDF a Telegram
          const pdfData: QuotePDFData = {
            quote_number: created.quoteNumber,
            date: new Date().toLocaleDateString("es-GT", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }),
            client_name: data.contact.name,
            client_company: data.contact.company || undefined,
            client_email: data.contact.email,
            project_description: data.description,
            items: [{
              description: `Proyecto: ${data.service} - ${data.deadline}`,
              hours: Math.round((created.estimate.hours_min + created.estimate.hours_max) / 2),
              rate: 75,
              amount: Math.round((created.estimate.price_min + created.estimate.price_max) / 2),
            }],
            subtotal: created.estimate.price_min,
            discount: 0,
            total: created.estimate.price_max,
            estimated_hours_min: created.estimate.hours_min,
            estimated_hours_max: created.estimate.hours_max,
            valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("es-GT", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }),
            notes: data.features ? `Funcionalidades: ${data.features}` : undefined,
          };

          console.log(`[Telegram] Generating PDF for quote #${created.quoteNumber}`);
          const doc = await generateQuotePDF(pdfData);
          const pdfBuffer = doc.output("arraybuffer");
          console.log(`[Telegram] PDF generated, size=${pdfBuffer.byteLength} bytes`);

          const pdfCaption = `📄 <b>Cotización #${created.quoteNumber}</b>\n\n` +
            `👤 ${data.contact.name}\n` +
            `🛠 ${data.service}\n` +
            `💰 Q${created.estimate.price_min.toLocaleString()} - Q${created.estimate.price_max.toLocaleString()}\n` +
            `⏰ ${data.deadline}`;

          await sendDocumentBuffer(
            Number(adminChatId),
            pdfBuffer,
            `cotizacion-${created.quoteNumber}.pdf`,
            pdfCaption
          );
          console.log(`[Telegram] PDF sent successfully`);
        } catch (tgErr) {
          console.error("[Telegram] Notification/PDF failed:", tgErr);
        }
      })();
    }

    return Response.json(
      {
        success: true,
        leadId: created.leadId,
        quoteId: created.quoteId,
        quoteNumber: created.quoteNumber,
        estimate: created.estimate,
        // Token firmado de vida corta para descargar el PDF desde /cotizar/exito
        pdfToken: generatePdfToken(created.quoteId),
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
