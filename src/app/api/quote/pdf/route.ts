import { NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { generateQuotePDF, type QuotePDFData } from "@/lib/pdf-generator";
import { logSecurityEvent } from "@/lib/security-logger";
import { getClientIP } from "@/lib/rate-limit";
import { verifyPdfToken } from "@/lib/quote-pdf-token";
import { getSessionUser } from "@/lib/admin-auth";

const PDFRequestSchema = z.object({
  id: z.string().uuid(),
});

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { searchParams } = new URL(request.url);
  const quoteId = searchParams.get("id");

  const validationResult = PDFRequestSchema.safeParse({ id: quoteId });
  if (!validationResult.success) {
    logSecurityEvent({
      type: "invalid_input",
      ip,
      path: "/api/quote/pdf",
      details: { quoteId, errors: validationResult.error.flatten() },
    });
    return Response.json(
      { error: "Se requiere un ID de cotización válido" },
      { status: 400 }
    );
  }

  const { id: validQuoteId } = validationResult.data;

  // Autorización: token firmado de la URL de éxito, O sesión admin activa.
  // Sin ninguno de los dos, el PDF con PII no se entrega.
  const token = searchParams.get("token");
  const tokenCheck = verifyPdfToken(validQuoteId, token);
  if (!tokenCheck.valid) {
    const adminUser = await getSessionUser();
    if (!adminUser) {
      logSecurityEvent({
        type: "unauthorized_access",
        ip,
        path: "/api/quote/pdf",
        details: { quoteId: validQuoteId, reason: tokenCheck.reason },
      });
      return Response.json(
        { error: "Enlace de descarga inválido o expirado" },
        { status: 403 }
      );
    }
  }

  try {
    const supabase = await createServiceClient();

    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .select("*")
      .eq("id", validQuoteId)
      .single();

    if (quoteError || !quote) {
      return Response.json(
        { error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("*")
      .eq("id", quote.lead_id)
      .single();

    if (leadError || !lead) {
      return Response.json(
        { error: "Información del cliente no encontrada" },
        { status: 404 }
      );
    }

    const { data: client } = await supabase
      .from("clients")
      .select("*")
      .eq("id", lead.client_id)
      .single();

    const { data: items } = await supabase
      .from("quote_items")
      .select("*")
      .eq("quote_id", validQuoteId);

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
      client_name: client?.name || lead.name || "Cliente",
      client_company: client?.company || undefined,
      client_email: client?.email || lead.email || "",
      project_description: lead.notes || "Proyecto personalizado",
      items: (items || []).map((item: { description: string; hours: number; rate: number; amount: number }) => ({
        description: item.description,
        hours: item.hours || 0,
        rate: item.rate || 0,
        amount: item.amount || 0,
      })),
      subtotal: quote.subtotal || 0,
      discount: quote.discount || 0,
      total: quote.total || 0,
      estimated_hours_min: 0,
      estimated_hours_max: 0,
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
    const pdfBuffer = doc.output("arraybuffer");

    return new Response(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cotizacion-${quote.quote_number || validQuoteId.slice(0, 8)}.pdf"`,
      },
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return Response.json(
      { error: "Error al generar el PDF" },
      { status: 500 }
    );
  }
}
