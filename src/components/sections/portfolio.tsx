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

// Proyectos públicos: se agregan aquí cuando haya casos reales documentados.
// Los filtros quedan listos para cuando existan proyectos en cada categoría.
const projects: {
  title: string;
  category: Filter;
  problem: string;
  solution: string;
  technologies: string[];
  result: string;
}[] = [];

export function PortfolioSection() {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");

  const filtered =
    activeFilter === "all"
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  return (
    <section id="proyectos" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {filters.map((f) => (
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
            </button>
          ))}
        </div>

        {/* Projects grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => (
              <Card
                key={project.title}
                className="group hover:shadow-md transition-all duration-300"
              >
                <CardContent className="p-6">
                  <Badge variant="secondary" className="mb-3 text-xs font-mono">
                    {project.category.toUpperCase()}
                  </Badge>
                  <h3 className="text-lg font-semibold mb-3">{project.title}</h3>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-muted-foreground text-xs font-mono">
                        PROBLEMA
                      </span>
                      <p className="mt-1">{project.problem}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs font-mono">
                        SOLUCIÓN
                      </span>
                      <p className="mt-1">{project.solution}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs font-mono">
                        RESULTADO
                      </span>
                      <p className="mt-1">{project.result}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded text-xs bg-secondary text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center text-center py-16 px-6">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <FolderOpen className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Proyectos próximamente</h3>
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
        )}
      </div>
    </section>
  );
}
