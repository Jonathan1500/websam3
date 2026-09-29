"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { Wrench, GripVertical, Pencil, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Service } from "@/types";

export default function ServicesPage() {
  const supabase = createClient();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", description: "" });

  async function fetchServices() {
    setLoading(true);
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true });
    setServices(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void (async () => {
      await fetchServices();
    })();
  }, []);

  async function toggleActive(id: string, current: boolean) {
    await supabase
      .from("services")
      .update({ active: !current, updated_at: new Date().toISOString() })
      .eq("id", id);
    fetchServices();
  }

  async function saveEdit(id: string) {
    await supabase
      .from("services")
      .update({
        name: editForm.name,
        description: editForm.description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    setEditingId(null);
    fetchServices();
  }

  function startEdit(service: Service) {
    setEditingId(service.id);
    setEditForm({ name: service.name, description: service.description });
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Servicios</h1>
          <p className="text-muted-foreground">Cargando servicios...</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-card p-6 animate-pulse"
            >
              <div className="h-6 w-32 bg-muted rounded mb-4" />
              <div className="h-4 w-full bg-muted rounded mb-2" />
              <div className="h-4 w-3/4 bg-muted rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Servicios</h1>
        <p className="text-muted-foreground">
          Administra los servicios ofrecidos en tu sitio.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <Card key={service.id} className="relative">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Wrench className="h-5 w-5 text-primary" />
                </div>
                {editingId === service.id ? (
                  <Input
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="h-8 text-sm"
                  />
                ) : (
                  <CardTitle className="text-base">{service.name}</CardTitle>
                )}
              </div>
              <Badge variant={service.active ? "success" : "secondary"}>
                {service.active ? "Activo" : "Inactivo"}
              </Badge>
            </CardHeader>
            <CardContent>
              {editingId === service.id ? (
                <div className="space-y-3">
                  <Textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    className="min-h-[60px] text-sm"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => saveEdit(service.id)}>
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Guardar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {service.description}
                  </p>
                  <div className="flex items-center gap-2 mt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEdit(service)}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActive(service.id, service.active)}
                    >
                      {service.active ? "Desactivar" : "Activar"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {services.length === 0 && (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Wrench className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">No se encontraron servicios</p>
        </div>
      )}
    </div>
  );
}
