"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DataTable, Column } from "@/components/dashboard/data-table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/types";
import { NewProjectDialog } from "./new-project-dialog";

const statusOptions = [
  "new",
  "analyzing",
  "quote_ready",
  "contacted",
  "negotiation",
  "approved",
  "rejected",
  "development",
  "completed",
] as const;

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

const statusLabels: Record<string, string> = {
  new: "Nuevo",
  analyzing: "Analizando",
  quote_ready: "Cotización lista",
  contacted: "Contactado",
  negotiation: "Negociación",
  approved: "Aprobado",
  rejected: "Rechazado",
  development: "En desarrollo",
  completed: "Completado",
};

export default function ProjectsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let query = supabase
        .from("projects")
        .select("*, lead:leads(name)")
        .order("created_at", { ascending: false });

      if (statusFilter) {
        query = query.eq("status", statusFilter);
      }

      const { data } = await query;
      if (cancelled) return;
      setProjects(data ?? []);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, supabase]);

  const filtered = projects.filter((p) =>
    search
      ? p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.technology.toLowerCase().includes(search.toLowerCase())
      : true
  );

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: "name",
      header: "Proyecto",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium">{item.name as string}</p>
          <p className="text-xs text-muted-foreground truncate max-w-[200px]">
            {item.description as string}
          </p>
        </div>
      ),
    },
    {
      key: "lead",
      header: "Cliente",
      render: (item) => {
        const lead = item.lead as { name?: string } | null;
        return        <span>{lead?.name ?? "Desconocido"}</span>;
      },
    },
    {
      key: "status",
      header: "Estado",
      sortable: true,
      render: (item) => (
        <Badge variant={statusColors[item.status as string] ?? "secondary"}>
          {statusLabels[item.status as string] ?? (item.status as string).replace(/_/g, " ")}
        </Badge>
      ),
    },
    {
      key: "technology",
      header: "Tecnología",
      sortable: true,
      render: (item) => <span>{item.technology as string}</span>,
    },
    {
      key: "estimated_hours",
      header: "Horas",
      sortable: true,
      render: (item) => <span>{item.estimated_hours as number}h</span>,
    },
    {
      key: "start_date",
      header: "Fechas",
      sortable: true,
      render: (item) => (
        <span className="text-muted-foreground text-xs">
          {item.start_date ? formatDate(item.start_date as string) : "—"}
          {item.end_date ? ` → ${formatDate(item.end_date as string)}` : ""}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Proyectos</h1>
          <p className="text-muted-foreground">
            Gestiona y da seguimiento a todos los proyectos. Los finalizados
            se publican automáticamente en la sección de proyectos del sitio.
          </p>
        </div>
        <NewProjectDialog />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o tecnología..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {statusFilter && (
            <Badge variant="secondary" className="ml-1">1</Badge>
          )}
        </Button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant={statusFilter === "" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("")}
          >
            Todas
          </Button>
          {statusOptions.map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {statusLabels[status] ?? status.replace(/_/g, " ")}
            </Button>
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        data={filtered as unknown as Record<string, unknown>[]}
        loading={loading}
        onRowClick={(item) => router.push(`/admin/projects/${item.id}`)}
      />
    </div>
  );
}
