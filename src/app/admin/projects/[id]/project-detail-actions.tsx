"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

const statuses = [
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

export function ProjectDetailActions({
  projectId,
  currentStatus,
}: {
  projectId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [updating, setUpdating] = useState(false);

  async function updateStatus(newStatus: string) {
    setUpdating(true);
    await supabase
      .from("projects")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", projectId);
    setUpdating(false);
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={updating}>
          Cambiar estado
          <ChevronDown className="h-4 w-4 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {statuses.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => updateStatus(status)}
            className={status === currentStatus ? "bg-muted" : ""}
          >
            {statusLabels[status] ?? status.replace(/_/g, " ")}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
