"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Eye, Send, FileDown } from "lucide-react";
import { DataTable, Column } from "@/components/dashboard/data-table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Quote } from "@/types";

const statusOptions = ["draft", "sent", "viewed", "accepted", "rejected", "expired"] as const;

const statusColors: Record<string, "default" | "secondary" | "success" | "destructive" | "outline"> = {
  draft: "outline",
  sent: "default",
  viewed: "secondary",
  accepted: "success",
  rejected: "destructive",
  expired: "secondary",
};

const statusLabels: Record<string, string> = {
  draft: "Borrador",
  sent: "Enviada",
  viewed: "Vista",
  accepted: "Aceptada",
  rejected: "Rechazada",
  expired: "Expirada",
};

export default function QuotesPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchQuotes();
  }, [statusFilter]);

  async function fetchQuotes() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/quotes");
      const json = await res.json();
      let data = json.quotes || [];

      if (statusFilter) {
        data = data.filter((q: Quote) => q.status === statusFilter);
      }

      setQuotes(data);
    } catch (err) {
      console.error("[Admin Quotes] Fetch error:", err);
      setQuotes([]);
    }
    setLoading(false);
  }

  async function markSent(id: string) {
    await fetch(`/api/admin/quotes`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status: "sent" }) });
    fetchQuotes();
  }

  const filtered = quotes.filter((q) =>
    search
      ? q.quote_number.toLowerCase().includes(search.toLowerCase()) ||
        ((q.lead as { name?: string } | null)?.name ?? "").toLowerCase().includes(search.toLowerCase())
      : true
  );

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: "quote_number",
      header: "Cotización #",
      sortable: true,
      render: (item) => <span className="font-mono text-sm">{item.quote_number as string}</span>,
    },
    {
      key: "lead",
      header: "Cliente",
      sortable: false,
      render: (item) => {
        const lead = item.lead as { name?: string } | null;
        return <span>{lead?.name ?? "Sin nombre"}</span>;
      },
    },
    {
      key: "status",
      header: "Estado",
      sortable: true,
      render: (item) => (
        <Badge variant={statusColors[item.status as string] ?? "secondary"}>
          {statusLabels[item.status as string] ?? (item.status as string)}
        </Badge>
      ),
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      render: (item) => (
        <span className="font-medium">{formatCurrency(item.total as number)}</span>
      ),
    },
    {
      key: "created_at",
      header: "Fecha",
      sortable: true,
      render: (item) => (
        <span className="text-muted-foreground">{formatDate(item.created_at as string)}</span>
      ),
    },
    {
      key: "valid_until",
      header: "Válido hasta",
      sortable: true,
      render: (item) => (
        <span className="text-muted-foreground">{formatDate(item.valid_until as string)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-20",
      render: (item) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/admin/quotes/${item.id}`);
            }}
            title="Ver detalle"
          >
            <Eye className="h-4 w-4" />
          </Button>
          {/* Descargar PDF generado por el sistema (sesión admin => autorizado) */}
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              window.open(
                `/api/quote/pdf?id=${item.id}`,
                "_blank",
                "noopener,noreferrer"
              );
            }}
            title="Descargar PDF"
          >
            <FileDown className="h-4 w-4" />
          </Button>
          {item.status === "draft" && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                markSent(item.id as string);
              }}
            >
              <Send className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cotizaciones</h1>
        <p className="text-muted-foreground">
          Administra las cotizaciones y propuestas.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por # o cliente..."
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
              {statusLabels[status] ?? status}
            </Button>
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        data={filtered as unknown as Record<string, unknown>[]}
        loading={loading}
        onRowClick={(item) => router.push(`/admin/quotes/${item.id}`)}
      />
    </div>
  );
}
