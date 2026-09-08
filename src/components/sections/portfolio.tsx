"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type Filter = "all" | "wordpress" | "laravel" | "nextjs" | "ai" | "automation";

const filters: { label: string; value: Filter }[] = [
  { label: "ALL", value: "all" },
  { label: "WORDPRESS", value: "wordpress" },
  { label: "LARAVEL", value: "laravel" },
  { label: "NEXT.JS", value: "nextjs" },
  { label: "AI", value: "ai" },
  { label: "AUTOMATION", value: "automation" },
];

const projects = [
  {
    title: "E-Commerce Platform",
    category: "wordpress" as const,
    problem: "Negocio necesitaba tienda online con gestión de inventario.",
    solution: "WooCommerce personalizado con integración de inventario y reportes.",
    technologies: ["WordPress", "WooCommerce", "PHP", "MySQL"],
    result: "Tienda operativa con +500 productos y automatización de pedidos.",
  },
  {
    title: "Enterprise CRM",
    category: "laravel" as const,
    problem: "Empresa necesitaba sistema de gestión de clientes a medida.",
    solution: "CRM completo con roles, permisos, dashboards y reportes.",
    technologies: ["Laravel", "Vue.js", "PostgreSQL", "Redis"],
    result: "Sistema adoptado por 50+ usuarios internos.",
  },
  {
    title: "SaaS Dashboard",
    category: "nextjs" as const,
    problem: "Startup necesitaba dashboard para gestión de suscripciones.",
    solution: "Plataforma SaaS con auth, billing y analytics en tiempo real.",
    technologies: ["Next.js", "TypeScript", "Supabase", "Stripe"],
    result: "Plataforma escalable con 1000+ usuarios activos.",
  },
  {
    title: "AI Document Analyzer",
    category: "ai" as const,
    problem: "Empresa procesaba documentos manualmente horas al día.",
    solution: "Sistema de IA que extrae y clasifica información automáticamente.",
    technologies: ["Python", "OpenAI", "FastAPI", "React"],
    result: "Reducción del 80% en tiempo de procesamiento.",
  },
  {
    title: "Lead Automation",
    category: "automation" as const,
    problem: "Negocio perdía leads por falta de seguimiento rápido.",
    solution: "Sistema automático de captura, análisis y notificación de leads.",
    technologies: ["Next.js", "Telegram Bot", "Supabase", "AI"],
    result: "Tiempo de respuesta reducido de 24h a 5 minutos.",
  },
  {
    title: "Corporate Website",
    category: "wordpress" as const,
    problem: "Empresa necesitaba presencia web profesional y escalable.",
    solution: "WordPress headless con frontend de alto rendimiento.",
    technologies: ["WordPress", "Next.js", "REST API", "Vercel"],
    result: "Score de 98 en Lighthouse y SEO optimizado.",
  },
];

export function PortfolioSection() {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");

  const filtered =
    activeFilter === "all"
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  return (
    <section id="proyectos" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            PORTFOLIO
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Proyectos seleccionados
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Ejemplos de proyectos que ilustran mi enfoque y capacidades.
          </p>
        </div>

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <Card key={project.title} className="group hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <Badge variant="secondary" className="mb-3 text-xs font-mono">
                  {project.category.toUpperCase()}
                </Badge>
                <h3 className="text-lg font-semibold mb-3">{project.title}</h3>

                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-muted-foreground text-xs font-mono">PROBLEMA</span>
                    <p className="mt-1">{project.problem}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-xs font-mono">SOLUCIÓN</span>
                    <p className="mt-1">{project.solution}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-xs font-mono">RESULTADO</span>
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
      </div>
    </section>
  );
}
