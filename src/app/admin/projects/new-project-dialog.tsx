"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";

const statusOptions = [
  { value: "new", label: "Nuevo" },
  { value: "development", label: "En desarrollo" },
  { value: "completed", label: "Finalizado" },
];

export function NewProjectDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          description: fd.get("description"),
          technology: fd.get("technology"),
          status: fd.get("status"),
          estimated_hours: fd.get("estimated_hours") || null,
          start_date: fd.get("start_date") || null,
          end_date: fd.get("end_date") || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se pudo crear el proyecto.");
      setOpen(false);
      form.reset();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo crear el proyecto."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo proyecto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nuevo proyecto</DialogTitle>
          <DialogDescription>
            Registra un proyecto propio. Los finalizados aparecen en la sección
            de proyectos del sitio público.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="np-name" className="text-sm font-medium">
              Nombre *
            </label>
            <Input
              id="np-name"
              name="name"
              required
              minLength={2}
              maxLength={200}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="np-desc" className="text-sm font-medium">
              Descripción
            </label>
            <Textarea id="np-desc" name="description" rows={3} maxLength={2000} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="np-tech" className="text-sm font-medium">
                Tecnologías
              </label>
              <Input
                id="np-tech"
                name="technology"
                placeholder="Next.js, Supabase..."
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="np-status" className="text-sm font-medium">
                Estado
              </label>
              <select
                id="np-status"
                name="status"
                defaultValue="development"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              >
                {statusOptions.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="np-start" className="text-sm font-medium">
                Fecha de inicio
              </label>
              <Input id="np-start" name="start_date" type="date" />
            </div>
            <div className="space-y-2">
              <label htmlFor="np-end" className="text-sm font-medium">
                Fecha de fin
              </label>
              <Input id="np-end" name="end_date" type="date" />
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="np-hours" className="text-sm font-medium">
              Horas estimadas
            </label>
            <Input
              id="np-hours"
              name="estimated_hours"
              type="number"
              min="0"
              step="1"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Crear proyecto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
