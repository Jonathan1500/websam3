import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, Building, Calendar, Tag, Globe, MessageSquare } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Quote, Conversation, Attachment } from "@/types";
import { LeadDetailActions } from "./lead-detail-actions";

const statusColors: Record<string, "default" | "secondary" | "success" | "destructive" | "outline"> = {
  new: "default",
  analyzing: "secondary",
  quote_ready: "secondary",
  contacted: "outline",
  negotiation: "secondary",
  approved: "success",
  rejected: "destructive",
  development: "success",
  completed: "success",
};

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Auth server-side: sin sesión válida no se renderiza nada de la BD
  const user = await getSessionUser();
  if (!user) redirect("/admin-login");

  const supabase = await createServiceClient();

  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).single();

  if (!lead) notFound();

  const [
    { data: analysis },
    { data: quotes },
    { data: conversations },
    { data: attachments },
  ] = await Promise.all([
    supabase.from("ai_analyses").select("*").eq("lead_id", id).single(),
    supabase.from("quotes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("conversations").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("attachments").select("*").eq("lead_id", id),
  ]);

  const infoItems = [
    { icon: Mail, label: "Email", value: lead.email },
    { icon: Phone, label: "Phone", value: lead.phone },
    { icon: Building, label: "Company", value: lead.company },
    { icon: Globe, label: "Telegram", value: lead.telegram_username ? `@${lead.telegram_username}` : null },
    { icon: Tag, label: "Service", value: lead.service?.replace(/_/g, " ") },
    { icon: Calendar, label: "Budget", value: lead.budget_range },
  ].filter((item) => item.value);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Leads
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{lead.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={statusColors[lead.status] ?? "secondary"}>
              {lead.status.replace(/_/g, " ")}
            </Badge>
            <span className="text-sm text-muted-foreground">
              from {lead.source} · {formatDate(lead.created_at)}
            </span>
          </div>
        </div>
        <LeadDetailActions leadId={lead.id} currentStatus={lead.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {infoItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              {lead.deadline && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">Deadline</p>
                  <p className="text-sm font-medium">{formatDate(lead.deadline)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {lead.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{lead.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* AI Analysis */}
          {analysis && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">AI Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {analysis.project_type && (
                    <div>
                      <p className="text-xs text-muted-foreground">Project Type</p>
                      <p className="text-sm font-medium">{analysis.project_type}</p>
                    </div>
                  )}
                  {analysis.suggested_tech && (
                    <div>
                      <p className="text-xs text-muted-foreground">Suggested Tech</p>
                      <p className="text-sm font-medium">{analysis.suggested_tech}</p>
                    </div>
                  )}
                  {analysis.complexity && (
                    <div>
                      <p className="text-xs text-muted-foreground">Complexity</p>
                      <Badge
                        variant={
                          analysis.complexity === "high"
                            ? "destructive"
                            : analysis.complexity === "medium"
                            ? "secondary"
                            : "success"
                        }
                      >
                        {analysis.complexity}
                      </Badge>
                    </div>
                  )}
                  {analysis.estimated_hours_min && analysis.estimated_hours_max && (
                    <div>
                      <p className="text-xs text-muted-foreground">Est. Hours</p>
                      <p className="text-sm font-medium">
                        {analysis.estimated_hours_min}–{analysis.estimated_hours_max}h
                      </p>
                    </div>
                  )}
                </div>
                {analysis.features && analysis.features.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Features</p>
                    <div className="flex flex-wrap gap-1">
                      {analysis.features.map((f: string, i: number) => (
                        <Badge key={i} variant="outline">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {analysis.risks && analysis.risks.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Risks</p>
                    <div className="flex flex-wrap gap-1">
                      {analysis.risks.map((r: string, i: number) => (
                        <Badge key={i} variant="destructive">
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quotes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quotes</CardTitle>
            </CardHeader>
            <CardContent>
              {quotes && quotes.length > 0 ? (
                <div className="space-y-2">
                  {quotes.map((q: Quote) => (
                    <Link
                      key={q.id}
                      href={`/admin/quotes/${q.id}`}
                      className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                    >
                      <div>
                        <p className="text-sm font-medium">{q.quote_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(q.created_at)}
                        </p>
                      </div>
                      <Badge variant={statusColors[q.status] ?? "secondary"}>
                        {q.status}
                      </Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No quotes yet
                </p>
              )}
            </CardContent>
          </Card>

          {/* Conversations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conversations</CardTitle>
            </CardHeader>
            <CardContent>
              {conversations && conversations.length > 0 ? (
                <div className="space-y-2">
                  {conversations.map((c: Conversation) => (
                    <Link
                      key={c.id}
                      href={`/admin/conversations/${c.id}`}
                      className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium capitalize">{c.channel}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(c.created_at)}
                          </p>
                        </div>
                      </div>
                      <Badge variant={c.status === "active" ? "success" : "secondary"}>
                        {c.status}
                      </Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No conversations
                </p>
              )}
            </CardContent>
          </Card>

          {/* Attachments */}
          {attachments && attachments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Attachments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {attachments.map((a: Attachment) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border border-border p-3"
                    >
                      <p className="text-sm truncate">{a.original_name}</p>
                      <span className="text-xs text-muted-foreground shrink-0 ml-2">
                        {(a.size / 1024).toFixed(0)} KB
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
