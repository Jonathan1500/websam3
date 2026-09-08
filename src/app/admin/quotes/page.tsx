"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Eye, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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

export default function QuotesPage() {
  const router = useRouter();
  const supabase = createClient();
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
    let query = supabase
      .from("quotes")
      .select("*, lead:leads(name)")
      .order("created_at", { ascending: false });

    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    const { data } = await query;
    setQuotes(data ?? []);
    setLoading(false);
  }

  async function markSent(id: string) {
    await supabase
      .from("quotes")
      .update({ status: "sent", updated_at: new Date().toISOString() })
      .eq("id", id);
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
      header: "Quote #",
      sortable: true,
      render: (item) => <span className="font-mono text-sm">{item.quote_number as string}</span>,
    },
    {
      key: "lead",
      header: "Lead",
      sortable: false,
      render: (item) => {
        const lead = item.lead as { name?: string } | null;
        return <span>{lead?.name ?? "Unknown"}</span>;
      },
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (item) => (
        <Badge variant={statusColors[item.status as string] ?? "secondary"}>
          {(item.status as string).replace(/_/g, " ")}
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
      header: "Date",
      sortable: true,
      render: (item) => (
        <span className="text-muted-foreground">{formatDate(item.created_at as string)}</span>
      ),
    },
    {
      key: "valid_until",
      header: "Valid Until",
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
          >
            <Eye className="h-4 w-4" />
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
        <h1 className="text-2xl font-bold tracking-tight">Quotes</h1>
        <p className="text-muted-foreground">
          Manage quotes and proposals.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by quote # or lead..."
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
          Filters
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
            All
          </Button>
          {statusOptions.map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {status}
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
