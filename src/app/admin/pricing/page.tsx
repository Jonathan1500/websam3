"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DataTable, Column } from "@/components/dashboard/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PricingRule } from "@/types";

export default function PricingPage() {
  const supabase = createClient();
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    technology: "",
    complexity: "medium" as "low" | "medium" | "high",
    min_hours: 0,
    max_hours: 0,
    rate_multiplier: 1,
  });

  useEffect(() => {
    fetchRules();
  }, []);

  async function fetchRules() {
    setLoading(true);
    const { data } = await supabase
      .from("pricing_rules")
      .select("*")
      .order("technology", { ascending: true });
    setRules(data ?? []);
    setLoading(false);
  }

  async function createRule() {
    await supabase.from("pricing_rules").insert({
      technology: form.technology,
      complexity: form.complexity,
      min_hours: form.min_hours,
      max_hours: form.max_hours,
      rate_multiplier: form.rate_multiplier,
      active: true,
    });
    setShowNew(false);
    resetForm();
    fetchRules();
  }

  async function updateRule(id: string) {
    await supabase
      .from("pricing_rules")
      .update({
        technology: form.technology,
        complexity: form.complexity,
        min_hours: form.min_hours,
        max_hours: form.max_hours,
        rate_multiplier: form.rate_multiplier,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    setEditingId(null);
    resetForm();
    fetchRules();
  }

  async function deleteRule(id: string) {
    await supabase.from("pricing_rules").delete().eq("id", id);
    fetchRules();
  }

  async function toggleActive(id: string, current: boolean) {
    await supabase
      .from("pricing_rules")
      .update({ active: !current, updated_at: new Date().toISOString() })
      .eq("id", id);
    fetchRules();
  }

  function resetForm() {
    setForm({
      technology: "",
      complexity: "medium",
      min_hours: 0,
      max_hours: 0,
      rate_multiplier: 1,
    });
  }

  function startEdit(rule: PricingRule) {
    setEditingId(rule.id);
    setForm({
      technology: rule.technology,
      complexity: rule.complexity,
      min_hours: rule.min_hours,
      max_hours: rule.max_hours,
      rate_multiplier: rule.rate_multiplier,
    });
  }

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: "technology",
      header: "Tecnología",
      sortable: true,
      render: (item) => <span className="font-medium">{item.technology as string}</span>,
    },
    {
      key: "complexity",
      header: "Complejidad",
      sortable: true,
      render: (item) => (
        <Badge
          variant={
            item.complexity === "high"
              ? "destructive"
              : item.complexity === "medium"
              ? "secondary"
              : "success"
          }
        >
          {item.complexity as string}
        </Badge>
      ),
    },
    {
      key: "min_hours",
      header: "Horas Mín.",
      sortable: true,
      render: (item) => <span>{item.min_hours as number}h</span>,
    },
    {
      key: "max_hours",
      header: "Horas Máx.",
      sortable: true,
      render: (item) => <span>{item.max_hours as number}h</span>,
    },
    {
      key: "rate_multiplier",
      header: "Tarifa",
      sortable: true,
      render: (item) => (
        <span className="font-mono">{(item.rate_multiplier as number).toFixed(2)}x</span>
      ),
    },
    {
      key: "active",
      header: "Estado",
      render: (item) => (
        <Badge variant={item.active ? "success" : "secondary"}>
          {item.active ? "Activa" : "Inactiva"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (item) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              startEdit(item as unknown as PricingRule);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => deleteRule(item.id as string)}
              >
                Eliminar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => toggleActive(item.id as string, item.active as boolean)}
              >
                {item.active ? "Desactivar" : "Activar"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reglas de Precios</h1>
          <p className="text-muted-foreground">
            Administra los multiplicadores de precio por tecnología y complejidad.
          </p>
        </div>
        <Button onClick={() => setShowNew(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Regla
        </Button>
      </div>

      {(showNew || editingId) && (
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-sm font-medium mb-4">
            {editingId ? "Editar Regla" : "Nueva Regla"}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <Input
              placeholder="Tecnología"
              value={form.technology}
              onChange={(e) => setForm({ ...form, technology: e.target.value })}
            />
            <select
              value={form.complexity}
              onChange={(e) =>
                setForm({
                  ...form,
                  complexity: e.target.value as "low" | "medium" | "high",
                })
              }
              className="flex h-10 w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            >
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
            <Input
              type="number"
              placeholder="Horas Mín."
              value={form.min_hours || ""}
              onChange={(e) =>
                setForm({ ...form, min_hours: Number(e.target.value) })
              }
            />
            <Input
              type="number"
              placeholder="Horas Máx."
              value={form.max_hours || ""}
              onChange={(e) =>
                setForm({ ...form, max_hours: Number(e.target.value) })
              }
            />
            <Input
              type="number"
              step="0.01"
              placeholder="Multiplier"
              value={form.rate_multiplier || ""}
              onChange={(e) =>
                setForm({ ...form, rate_multiplier: Number(e.target.value) })
              }
            />
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              onClick={() => (editingId ? updateRule(editingId) : createRule)}
            >
              <Check className="h-3.5 w-3.5 mr-1" />
              {editingId ? "Actualizar" : "Crear"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditingId(null);
                setShowNew(false);
                resetForm();
              }}
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Cancelar
            </Button>
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        data={rules as unknown as Record<string, unknown>[]}
        loading={loading}
      />
    </div>
  );
}
