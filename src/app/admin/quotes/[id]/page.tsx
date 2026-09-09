import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { QuoteItem } from "@/types";
import { QuoteDetailActions } from "./quote-detail-actions";

const statusColors: Record<string, "default" | "secondary" | "success" | "destructive" | "outline"> = {
  draft: "outline",
  sent: "default",
  viewed: "secondary",
  accepted: "success",
  rejected: "destructive",
  expired: "secondary",
};

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServiceClient();

  const { data: quote } = await supabase
    .from("quotes")
    .select("*, lead:leads(*)")
    .eq("id", id)
    .single();

  if (!quote) notFound();

  const { data: items } = await supabase
    .from("quote_items")
    .select("*")
    .eq("quote_id", id)
    .order("created_at", { ascending: true });

  const lead = quote.lead as { name?: string; email?: string } | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/quotes"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Quotes
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="h-6 w-6 text-muted-foreground" />
            {quote.quote_number}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={statusColors[quote.status] ?? "secondary"}>
              {quote.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {lead?.name ?? "Unknown"} · {formatDate(quote.created_at)}
            </span>
          </div>
        </div>
        <QuoteDetailActions quoteId={quote.id} currentStatus={quote.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Line Items</CardTitle>
            </CardHeader>
            <CardContent>
              {items && items.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-12 gap-4 text-xs font-medium text-muted-foreground uppercase">
                    <div className="col-span-6">Description</div>
                    <div className="col-span-2 text-right">Hours</div>
                    <div className="col-span-2 text-right">Rate</div>
                    <div className="col-span-2 text-right">Amount</div>
                  </div>
                  {items.map((item: QuoteItem) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-4 items-center border-t border-border pt-3"
                    >
                      <div className="col-span-6 text-sm">{item.description}</div>
                      <div className="col-span-2 text-sm text-right">{item.hours}h</div>
                      <div className="col-span-2 text-sm text-right">
                        {formatCurrency(item.rate)}
                      </div>
                      <div className="col-span-2 text-sm text-right font-medium">
                        {formatCurrency(item.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No items
                </p>
              )}
            </CardContent>
          </Card>

          {quote.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{quote.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(quote.subtotal)}</span>
              </div>
              {quote.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-destructive">
                    -{formatCurrency(quote.discount)}
                  </span>
                </div>
              )}
              {quote.tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatCurrency(quote.tax)}</span>
                </div>
              )}
              <div className="border-t border-border pt-3 flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatCurrency(quote.total)}</span>
              </div>
              <div className="pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  Valid until {formatDate(quote.valid_until)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Lead Info */}
          {lead && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Lead</CardTitle>
              </CardHeader>
              <CardContent>
                <Link
                  href={`/admin/leads/${quote.lead_id}`}
                  className="text-sm font-medium hover:underline"
                >
                  {lead.name}
                </Link>
                <p className="text-xs text-muted-foreground mt-1">{lead.email}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
