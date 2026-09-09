import { Users, FileText, FolderKanban, MessageSquare, TrendingUp, UserPlus } from "lucide-react";
export const dynamic = "force-dynamic";
import { createServiceClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Lead, Conversation } from "@/types";

export default async function AdminDashboardPage() {
  const supabase = await createServiceClient();

  const [
    { count: totalLeads },
    { count: newLeads },
    { count: pendingQuotes },
    { count: activeProjects },
    { count: activeConversations },
    { data: recentLeads },
    { data: recentConversations },
    { data: acceptedQuotes },
  ] = await Promise.all([
    supabase.from("leads").select("*", { count: "exact", head: true }),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("quotes")
      .select("*", { count: "exact", head: true })
      .in("status", ["draft", "sent", "viewed"]),
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .in("status", ["development", "analyzing"]),
    supabase
      .from("conversations")
      .select("*", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("conversations")
      .select("*, lead:leads(name)")
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("quotes")
      .select("total")
      .eq("status", "accepted"),
  ]);

  const potentialRevenue =
    acceptedQuotes?.reduce((sum: number, q: { total?: number }) => sum + (q.total || 0), 0) ?? 0;

  const stats = [
    { icon: Users, value: totalLeads ?? 0, label: "Total Leads" },
    { icon: UserPlus, value: newLeads ?? 0, label: "New Leads" },
    { icon: FileText, value: pendingQuotes ?? 0, label: "Pending Quotes" },
    { icon: FolderKanban, value: activeProjects ?? 0, label: "Active Projects" },
    {
      icon: MessageSquare,
      value: activeConversations ?? 0,
      label: "Active Conversations",
    },
    {
      icon: TrendingUp,
      value: formatCurrency(potentialRevenue),
      label: "Potential Revenue",
    },
  ];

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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your business metrics and recent activity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            icon={stat.icon}
            value={stat.value}
            label={stat.label}
          />
        ))}
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Leads */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Leads</CardTitle>
          </CardHeader>
          <CardContent>
            {recentLeads && recentLeads.length > 0 ? (
              <div className="space-y-3">
                {recentLeads.map((lead: Lead) => (
                  <a
                    key={lead.id}
                    href={`/admin/leads/${lead.id}`}
                    className="flex items-center justify-between rounded-xl border border-border p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{lead.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {lead.service} · {lead.source}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant={statusColors[lead.status] ?? "secondary"}>
                        {lead.status.replace(/_/g, " ")}
                      </Badge>
                      <span className="text-xs text-muted-foreground hidden sm:block">
                        {formatDate(lead.created_at)}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                No leads yet
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Conversations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            {recentConversations && recentConversations.length > 0 ? (
              <div className="space-y-3">
                {recentConversations.map((conv: Conversation & { lead?: { name?: string } | null }) => (
                  <a
                    key={conv.id}
                    href={`/admin/conversations/${conv.id}`}
                    className="flex items-center justify-between rounded-xl border border-border p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {(conv.lead as { name?: string } | null)?.name ?? "Unknown"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {conv.channel} · {conv.status}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {formatDate(conv.updated_at)}
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                No conversations yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
