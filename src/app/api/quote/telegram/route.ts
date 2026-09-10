import { NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { generateQuotePDF, type QuotePDFData } from "@/lib/pdf-generator";
import { sendDocument } from "@/telegram/bot";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";

const TelegramQuoteSchema = z.object({
  quoteId: z.string().uuid(),
  chatId: z.number().int().positive(),
});

/**
 * Solo el chat de admin (TELEGRAM_ADMIN_CHAT_ID) puede recibir PDFs con
 * datos de clientes. Evita que cualquiera descargue cotizaciones a su chat.
 */
function isAllowedChatId(chatId: number): boolean {
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!adminChatId) return false;
  return chatId === Number(adminChatId);
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);

  const rateLimit = checkRateLimit(`telegram:${ip}`, RATE_LIMITS.quote);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/quote/telegram",
      details: { remaining: rateLimit.remaining },
    });
    return Response.json(
      { error: "Demasiadas solicitudes. Intenta de nuevo más tarde." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logSecurityEvent({
      type: "invalid_input",
      ip,
      path: "/api/quote/telegram",
      details: { error: "Invalid JSON" },
    });
    return Response.json(
      { error: "Cuerpo de solicitud inválido" },
      { status: 400 }
    );
  }

  const validationResult = TelegramQuoteSchema.safeParse(body);
  if (!validationResult.success) {
    logSecurityEvent({
      type: "invalid_input",
      ip,
      path: "/api/quote/telegram",
      details: { errors: validationResult.error.flatten() },
    });
    return Response.json(
      { error: "Datos inválidos", details: validationResult.error.flatten() },
      { status: 400 }
    );
  }

  const { quoteId, chatId } = validationResult.data;

  if (!isAllowedChatId(chatId)) {
    logSecurityEvent({
      type: "unauthorized_access",
      ip,
      path: "/api/quote/telegram",
      details: { chatId, quoteId },
    });
    return Response.json(
      { error: "Destino no autorizado" },
      { status: 403 }
    );
  }

  try {
    const supabase = await createServiceClient();

    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .select("*")
      .eq("id", quoteId)
      .single();

    if (quoteError || !quote) {
      return Response.json(
        { error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    const { data: lead } = await supabase
      .from("leads")
      .select("*")
      .eq("id", quote.lead_id)
      .single();

    const { data: client } = await supabase
      .from("clients")
      .select("*")
      .eq("id", lead?.client_id)
      .single();

    const { data: items } = await supabase
      .from("quote_items")
      .select("*")
      .eq("quote_id", quoteId);

    // Extraer URL de diseño de las notas del lead
    let designUrl: string | undefined;
    const notesText = lead?.notes || "";
    const urlMatch = notesText.match(/https?:\/\/[^\s)]+/);
    if (urlMatch) {
      designUrl = urlMatch[0];
    }

    const pdfData: QuotePDFData = {
      quote_number: quote.quote_number || "001",
      date: new Date(quote.created_at).toLocaleDateString("es-GT", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
      client_name: client?.name || lead?.name || "Cliente",
      client_company: client?.company || undefined,
      client_email: client?.email || lead?.email || "",
      project_description: lead?.notes || "Proyecto personalizado",
      items: (items || []).map((item: { description: string; hours: number; rate: number; amount: number }) => ({
        description: item.description,
        hours: item.hours || 0,
        rate: item.rate || 0,
        amount: item.amount || 0,
      })),
      subtotal: quote.subtotal || 0,
      discount: quote.discount || 0,
      total: quote.total || 0,
      estimated_hours_min: quote.estimated_hours_min || 0,
      estimated_hours_max: quote.estimated_hours_max || 0,
      valid_until: quote.valid_until
        ? new Date(quote.valid_until).toLocaleDateString("es-GT", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        : "",
      notes: quote.notes || undefined,
      designUrl,
    };

    const doc = await generateQuotePDF(pdfData);
    const pdfBase64 = doc.output("datauristring");

    const caption = `📄 <b>Cotización #${quote.quote_number || quoteId.slice(0, 8)}</b>\n\n` +
      `💰 Total estimado: Q${quote.total?.toFixed(2) || "0.00"}\n` +
      `⏱ Tiempo: ${quote.estimated_hours_min || 0} - ${quote.estimated_hours_max || 0} horas\n\n` +
      `Generado por SamDevGT`;

    await sendDocument(chatId, pdfBase64, caption);

    return Response.json({
      success: true,
      message: "Cotización enviada por Telegram",
    });
  } catch (error) {
    console.error("Telegram send error:", error);
    return Response.json(
      { error: "Error al enviar por Telegram" },
      { status: 500 }
    );
  }
}
