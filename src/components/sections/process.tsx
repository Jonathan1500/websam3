"use client";

import { Badge } from "@/components/ui/badge";

const steps = [
  { num: "01", title: "DISCOVERY", description: "Entiendo tu negocio, tus necesidades y tus objetivos." },
  { num: "02", title: "ANALYSIS", description: "Analizo requisitos, dependencias y alcance del proyecto." },
  { num: "03", title: "ARCHITECTURE", description: "Diseño la arquitectura técnica y la estructura de datos." },
  { num: "04", title: "DESIGN", description: "Creo la interfaz de usuario y la experiencia de uso." },
  { num: "05", title: "DEVELOPMENT", description: "Desarrollo el código con las mejores prácticas." },
  { num: "06", title: "INTEGRATION", description: "Integro APIs, servicios y sistemas externos." },
  { num: "07", title: "TESTING", description: "Pruebo cada funcionalidad para garantizar calidad." },
  { num: "08", title: "DEPLOYMENT", description: "Lanzo el proyecto a producción con monitoreo." },
  { num: "09", title: "SUPPORT", description: "Brindo soporte continuo y mejoras post-lanzamiento." },
];

export function ProcessSection() {
  return (
    <section id="proceso" className="py-20 lg:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            PROCESO
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            De la idea a producción
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Un proceso claro y transparente para cada proyecto.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {steps.map((step, i) => (
            <div key={step.num} className="flex gap-6 group">
              {/* Timeline */}
              <div className="flex flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border bg-card text-xs font-mono font-bold group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                  {step.num}
                </div>
                {i < steps.length - 1 && (
                  <div className="w-px flex-1 bg-border my-2" />
                )}
              </div>

              {/* Content */}
              <div className="pb-10">
                <h3 className="text-lg font-semibold font-mono mb-1">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
