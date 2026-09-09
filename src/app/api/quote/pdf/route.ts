import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { generateQuotePDF, type QuotePDFData } from "@/lib/pdf-generator";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const quoteId = searchParams.get("id");

  if (!quoteId) {
    return Response.json(
      { error: "Se requiere el ID de la cotización" },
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
      .eq("quote_id", quoteId);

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
    const pdfBuffer = doc.output("arraybuffer");

    return new Response(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cotizacion-${quote.quote_number || quoteId.slice(0, 8)}.pdf"`,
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
