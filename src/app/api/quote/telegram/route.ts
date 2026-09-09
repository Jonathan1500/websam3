import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { generateQuotePDF, type QuotePDFData } from "@/lib/pdf-generator";
import { sendDocument } from "@/telegram/bot";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Cuerpo de solicitud inválido" },
      { status: 400 }
    );
  }

  const { quoteId, chatId } = body as { quoteId?: string; chatId?: number };

  if (!quoteId) {
    return Response.json(
      { error: "Se requiere el ID de la cotización" },
      { status: 400 }
    );
  }

  if (!chatId) {
    return Response.json(
      { error: "Se requiere el chat ID de Telegram" },
      { status: 400 }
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
    };

    const doc = generateQuotePDF(pdfData);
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
