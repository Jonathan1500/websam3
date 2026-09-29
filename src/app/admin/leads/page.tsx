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
import type { Lead } from "@/types";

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

export default function LeadsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  async function fetchLeads() {
    setLoading(true);
    let query = supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    const { data } = await query;
    setLeads(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void (async () => {
      await fetchLeads();
    })();
  }, [statusFilter]);

  const filtered = leads.filter((lead) =>
    search
      ? lead.name.toLowerCase().includes(search.toLowerCase()) ||
        lead.email.toLowerCase().includes(search.toLowerCase())
      : true
  );

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: "name",
      header: "Nombre",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium">{item.name as string}</p>
          <p className="text-xs text-muted-foreground">{item.email as string}</p>
        </div>
      ),
    },
    {
      key: "service",
      header: "Servicio",
      sortable: true,
      render: (item) => (
        <span className="capitalize">{(item.service as string).replace(/_/g, " ")}</span>
      ),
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
      key: "source",
      header: "Origen",
      sortable: true,
      render: (item) => (
        <span className="capitalize">{item.source as string}</span>
      ),
    },
    {
      key: "created_at",
      header: "Fecha",
      sortable: true,
      render: (item) => (
        <span className="text-muted-foreground">
          {formatDate(item.created_at as string)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
        <p className="text-muted-foreground">
          Administra y da seguimiento a todos los leads entrantes.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o email..."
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
            <Badge variant="secondary" className="ml-1">
              1
            </Badge>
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
        onRowClick={(item) => router.push(`/admin/leads/${item.id}`)}
      />
    </div>
  );
}
