import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { ArrowLeft, FolderKanban, Calendar, Clock, Cpu } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { ProjectDetailActions } from "./project-detail-actions";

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

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Auth server-side: sin sesión válida no se renderiza nada de la BD
  const user = await getSessionUser();
  if (!user) redirect("/admin-login");

  const supabase = await createServiceClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*, lead:leads(*)")
    .eq("id", id)
    .single();

  if (!project) notFound();

  const lead = project.lead as { name?: string; email?: string } | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Proyectos
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <FolderKanban className="h-6 w-6 text-muted-foreground" />
            {project.name}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={statusColors[project.status] ?? "secondary"}>
              {statusLabels[project.status] ?? project.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {project.technology}
            </span>
          </div>
        </div>
        <ProjectDetailActions projectId={project.id} currentStatus={project.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Descripción</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{project.description}</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Detalles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                  <Cpu className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tecnología</p>
                  <p className="text-sm font-medium">{project.technology}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Horas Estimadas</p>
                  <p className="text-sm font-medium">{project.estimated_hours}h</p>
                </div>
              </div>
              {project.start_date && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fecha de Inicio</p>
                    <p className="text-sm font-medium">{formatDate(project.start_date)}</p>
                  </div>
                </div>
              )}
              {project.end_date && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fecha de Fin</p>
                    <p className="text-sm font-medium">{formatDate(project.end_date)}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {lead && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <Link
                  href={`/admin/leads/${project.lead_id}`}
                  className="text-sm font-medium hover:underline"
                >
                  {lead.name}
                </Link>
                <p className="text-xs text-muted-foreground mt-1">{lead.email}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
