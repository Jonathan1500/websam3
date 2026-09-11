"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FolderOpen, ArrowRight } from "lucide-react";
import Link from "next/link";

type Filter = "all" | "wordpress" | "laravel" | "nextjs" | "ai" | "automation";

const filters: { label: string; value: Filter }[] = [
  { label: "ALL", value: "all" },
  { label: "WORDPRESS", value: "wordpress" },
  { label: "LARAVEL", value: "laravel" },
  { label: "NEXT.JS", value: "nextjs" },
  { label: "AI", value: "ai" },
  { label: "AUTOMATION", value: "automation" },
];

export interface PublicProject {
  id: string;
  name: string;
  description: string | null;
  technology: string | null;
  start_date: string | null;
  end_date: string | null;
}

/** Mapea el texto de tecnologías del proyecto a una categoría de filtro. */
function mapCategory(technology: string | null): Filter {
  const t = (technology ?? "").toLowerCase();
  if (/wordpress|woocommerce|elementor|woo\b/.test(t)) return "wordpress";
  if (/laravel|php|codeigniter|symfony/.test(t)) return "laravel";
  if (/next|react|node|typescript|supabase/.test(t)) return "nextjs";
  if (/\bia\b|ai\b|openai|gpt|inteligencia|llm|chatbot/.test(t)) return "ai";
  if (/automat|bot|n8n|zapier|workflow|integraci/.test(t)) return "automation";
  return "nextjs";
}

function formatDateEs(date: string | null): string {
  if (!date) return "";
  try {
    return new Intl.DateTimeFormat("es-GT", {
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return "";
  }
}

export function PortfolioSection({ projects }: { projects: PublicProject[] }) {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");

  const filtered =
    activeFilter === "all"
      ? projects
      : projects.filter((p) => mapCategory(p.technology) === activeFilter);

  return (
    <section id="proyectos" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {filters.map((f) => {
            const count =
              f.value === "all"
                ? projects.length
                : projects.filter((p) => mapCategory(p.technology) === f.value)
                    .length;
            return (
              <button
                key={f.value}
                onClick={() => setActiveFilter(f.value)}
                className={`px-4 py-2 rounded-lg text-xs font-mono transition-all ${
                  activeFilter === f.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
                {count > 0 && (
                  <span
                    className={`ml-1.5 ${
                      activeFilter === f.value
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground/60"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Projects grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => {
              const tech = (project.technology ?? "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              const period = [
                formatDateEs(project.start_date),
                formatDateEs(project.end_date),
              ]
                .filter(Boolean)
                .join(" → ");

              return (
                <Card
                  key={project.id}
                  className="group hover:shadow-md transition-all duration-300"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <Badge
                        variant="secondary"
                        className="text-xs font-mono uppercase"
                      >
                        {mapCategory(project.technology)}
                      </Badge>
                      {period && (
                        <span className="text-xs text-muted-foreground">
                          {period}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                      {project.name}
                    </h3>
                    {project.description && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                        {project.description}
                      </p>
                    )}
                    {tech.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {tech.slice(0, 6).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded text-xs bg-secondary text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : projects.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center text-center py-16 px-6">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <FolderOpen className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Proyectos próximamente
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mb-6">
                Estoy documentando casos reales para mostrarlos aquí con problema,
                solución y resultados. Mientras tanto, puedo cotizar tu proyecto hoy mismo.
              </p>
              <Button asChild>
                <Link href="/cotizar">
                  Cotizar mi proyecto
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-12">
            No hay proyectos publicados en esta categoría todavía.
          </p>
        )}
      </div>
    </section>
  );
}
