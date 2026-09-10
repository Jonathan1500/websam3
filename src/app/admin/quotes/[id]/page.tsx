import { notFound, redirect } from "next/navigation";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { ArrowLeft, FileText, User, Mail, Phone, MessageSquare, Palette, Wrench, Clock, DollarSign, Globe, Image, Download } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { QuoteItem } from "@/types";
import { getSessionUser } from "@/lib/admin-auth";
import { QuoteDetailActions } from "./quote-detail-actions";

const statusColors: Record<string, "default" | "secondary" | "success" | "destructive" | "outline"> = {
  draft: "outline",
  sent: "default",
  viewed: "secondary",
  accepted: "success",
  rejected: "destructive",
  expired: "secondary",
};

const statusLabels: Record<string, string> = {
  draft: "Borrador", sent: "Enviada", viewed: "Vista",
  accepted: "Aceptada", rejected: "Rechazada", expired: "Expirada",
};

function parseNotes(notes: string | null) {
  if (!notes) return {};
  const sections: Record<string, string> = {};
  const parts = notes.split("\n\n");
  sections.description = parts[0] || "";
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith("Funcionalidades:")) sections.features = part.replace("Funcionalidades:", "").trim();
    else if (part.startsWith("Diseño")) sections.design = part;
    else if (part.startsWith("Estilo base:")) sections.style = part.replace("Estilo base:", "").trim();
    else if (part.startsWith("Colores de marca:")) sections.colors = part.replace("Colores de marca:", "").trim();
    else if (part.startsWith("Diseño IA de referencia")) sections.designUrl = part.match(/https?:\/\/[^\s)]+/)?.[0] || "";
    else if (part.startsWith("Hosting:")) sections.hosting = part.replace("Hosting:", "").trim();
    else if (part.startsWith("Origen:")) sections.origin = part.replace("Origen:", "").trim();
  }
  return sections;
}

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Auth server-side: sin sesión válida no se renderiza nada de la BD
  const user = await getSessionUser();
  if (!user) redirect("/admin-login");

  const supabase = await createServiceClient();

  const { data: quote } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", id)
    .single();

  if (!quote) notFound();

  const { data: items } = await supabase
    .from("quote_items")
    .select("*")
    .eq("quote_id", id)
    .order("created_at", { ascending: true });

  // Fetch lead + client separately
  let lead: Record<string, unknown> | null = null;
  let client: Record<string, unknown> | null = null;
  if (quote.lead_id) {
    const { data: leadData } = await supabase.from("leads").select("*").eq("id", quote.lead_id).single();
    lead = leadData;
    if (lead?.client_id) {
      const { data: clientData } = await supabase.from("clients").select("*").eq("id", lead.client_id).single();
      client = clientData;
    }
  }

  const notes = parseNotes(lead?.notes as string | null);
  const clientName = (client?.name as string) || (lead?.name as string) || "Sin nombre";
  const clientEmail = (client?.email as string) || "";
  const clientPhone = (client?.phone as string) || "";
  const clientCompany = (client?.company as string) || "";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/quotes"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Cotizaciones
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="h-6 w-6 text-muted-foreground" />
            Cotización #{quote.quote_number}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={statusColors[quote.status] ?? "secondary"}>
              {statusLabels[quote.status] ?? quote.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {clientName} · {formatDate(quote.created_at)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`/api/quote/pdf?id=${quote.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            Descargar PDF
          </a>
          <QuoteDetailActions quoteId={quote.id} currentStatus={quote.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Diseño de referencia */}
          {notes.designUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  Diseño de Referencia
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border border-border">
                  <img
                    src={notes.designUrl}
                    alt="Diseño de referencia"
                    className="w-full h-auto object-contain"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Diseño generado por IA que el cliente seleccionó como referencia
                </p>
              </CardContent>
            </Card>
          )}

          {/* Descripción del proyecto */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Descripción del Proyecto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{notes.description || "Sin descripción"}</p>
            </CardContent>
          </Card>

          {/* Funcionalidades */}
          {notes.features && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Funcionalidades Solicitadas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{notes.features}</p>
              </CardContent>
            </Card>
          )}

          {/* Diseño y estilo */}
          {notes.design && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Diseño
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm">{notes.design}</p>
                {notes.style && <p className="text-sm text-muted-foreground">{notes.style}</p>}
                {notes.colors && (
                  <p className="text-sm text-muted-foreground font-mono">{notes.colors}</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Detalle de Presupuesto</CardTitle>
            </CardHeader>
            <CardContent>
              {items && items.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-12 gap-4 text-xs font-medium text-muted-foreground uppercase">
                    <div className="col-span-6">Descripción</div>
                    <div className="col-span-2 text-right">Horas</div>
                    <div className="col-span-2 text-right">Tarifa</div>
                    <div className="col-span-2 text-right">Monto</div>
                  </div>
                  {items.map((item: QuoteItem) => (
                    <div key={item.id} className="grid grid-cols-12 gap-4 items-center border-t border-border pt-3">
                      <div className="col-span-6 text-sm">{item.description}</div>
                      <div className="col-span-2 text-sm text-right">{item.hours}h</div>
                      <div className="col-span-2 text-sm text-right">{formatCurrency(item.rate)}</div>
                      <div className="col-span-2 text-sm text-right font-medium">{formatCurrency(item.amount)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">Sin items</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Info del cliente */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-medium">{clientName}</p>
                {clientCompany && <p className="text-xs text-muted-foreground">{clientCompany}</p>}
              </div>
              {clientEmail && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${clientEmail}`} className="hover:underline">{clientEmail}</a>
                </div>
              )}
              {clientPhone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a href={`tel:${clientPhone}`} className="hover:underline">{clientPhone}</a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumen financiero */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Resumen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(quote.subtotal)}</span>
              </div>
              {quote.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Descuento</span>
                  <span className="text-destructive">-{formatCurrency(quote.discount)}</span>
                </div>
              )}
              <div className="border-t border-border pt-3 flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatCurrency(quote.total)}</span>
              </div>
              <div className="pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  Válido hasta {formatDate(quote.valid_until)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Servicio y plazo */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Wrench className="h-5 w-5" />
                Proyecto
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {lead && typeof lead.service === "string" && lead.service && (
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                  <span className="capitalize">{lead.service}</span>
                </div>
              )}
              {lead && typeof lead.budget_range === "string" && lead.budget_range && (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>Presupuesto: {lead.budget_range}</span>
                </div>
              )}
              {notes.hosting && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span>{notes.hosting}</span>
                </div>
              )}
              {notes.origin && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{notes.origin}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
