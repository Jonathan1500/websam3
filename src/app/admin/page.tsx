"use client";

import { Users, FileText, FolderKanban, MessageSquare, TrendingUp, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface DashboardLead {
  id: string;
  name: string;
  service: string;
  source: string;
  status: string;
  created_at: string;
}

interface DashboardConversation {
  id: string;
  channel: string;
  status: string;
  updated_at: string;
  lead?: { name?: string } | null;
}

interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  pendingQuotes: number;
  activeProjects: number;
  activeConversations: number;
  potentialRevenue: number;
  recentLeads: DashboardLead[];
  recentConversations: DashboardConversation[];
}

export default function AdminDashboardPage() {
  const supabase = createClient();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    async function load() {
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
        supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("quotes").select("*", { count: "exact", head: true }).in("status", ["draft", "sent", "viewed"]),
        supabase.from("projects").select("*", { count: "exact", head: true }).in("status", ["development", "analyzing"]),
        supabase.from("conversations").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(5),
        supabase.from("conversations").select("*, lead:leads(name)").order("updated_at", { ascending: false }).limit(5),
        supabase.from("quotes").select("total").eq("status", "accepted"),
      ]);

      const potentialRevenue = acceptedQuotes?.reduce((sum: number, q: { total?: number }) => sum + (q.total || 0), 0) ?? 0;

      setStats({
        totalLeads: totalLeads ?? 0,
        newLeads: newLeads ?? 0,
        pendingQuotes: pendingQuotes ?? 0,
        activeProjects: activeProjects ?? 0,
        activeConversations: activeConversations ?? 0,
        potentialRevenue,
        recentLeads: (recentLeads ?? []) as DashboardLead[],
        recentConversations: (recentConversations ?? []) as DashboardConversation[],
      });
    }
    load();
  }, [supabase]);

  const statusColors: Record<string, "default" | "secondary" | "success" | "destructive" | "outline"> = {
    new: "default", analyzing: "secondary", quote_ready: "secondary", contacted: "outline",
    negotiation: "secondary", approved: "success", rejected: "destructive",
    development: "success", completed: "success",
  };

  const statusLabels: Record<string, string> = {
    new: "Nuevo", analyzing: "Analizando", quote_ready: "Cotización lista",
    contacted: "Contactado", negotiation: "Negociación", approved: "Aprobado",
    rejected: "Rechazado", development: "En desarrollo", completed: "Completado",
  };

  if (!stats) {
    return <div className="p-8 text-muted-foreground animate-pulse">Cargando panel...</div>;
  }

  const statCards = [
    { icon: Users, value: stats.totalLeads, label: "Total de Leads" },
    { icon: UserPlus, value: stats.newLeads, label: "Leads Nuevos" },
    { icon: FileText, value: stats.pendingQuotes, label: "Cotizaciones Pendientes" },
    { icon: FolderKanban, value: stats.activeProjects, label: "Proyectos Activos" },
    { icon: MessageSquare, value: stats.activeConversations, label: "Conversaciones Activas" },
    { icon: TrendingUp, value: formatCurrency(stats.potentialRevenue), label: "Ingresos Potenciales" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Panel</h1>
        <p className="text-muted-foreground">Resumen de métricas y actividad reciente.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <StatCard key={stat.label} icon={stat.icon} value={stat.value} label={stat.label} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-lg">Leads Recientes</CardTitle></CardHeader>
          <CardContent>
            {stats.recentLeads.length > 0 ? (
              <div className="space-y-3">
                {stats.recentLeads.map((lead) => (
                  <a key={lead.id} href={`/admin/leads/${lead.id}`} className="flex items-center justify-between rounded-xl border border-border p-3 transition-colors hover:bg-muted/50">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{lead.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{lead.service} · {lead.source}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant={statusColors[lead.status] ?? "secondary"}>{statusLabels[lead.status] ?? lead.status}</Badge>
                      <span className="text-xs text-muted-foreground hidden sm:block">{formatDate(lead.created_at)}</span>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Sin leads aún</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Conversaciones Recientes</CardTitle></CardHeader>
          <CardContent>
            {stats.recentConversations.length > 0 ? (
              <div className="space-y-3">
                {stats.recentConversations.map((conv) => (
                  <a key={conv.id} href={`/admin/conversations/${conv.id}`} className="flex items-center justify-between rounded-xl border border-border p-3 transition-colors hover:bg-muted/50">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{conv.lead?.name ?? "Desconocido"}</p>
                      <p className="text-xs text-muted-foreground capitalize">{conv.channel} · {conv.status === "active" ? "activa" : "cerrada"}</p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{formatDate(conv.updated_at)}</span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Sin conversaciones aún</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
