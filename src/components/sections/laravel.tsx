"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const pipeline = [
  "REQUIREMENTS",
  "ARCHITECTURE",
  "DATABASE",
  "BACKEND",
  "API",
  "FRONTEND",
  "TESTING",
  "PRODUCTION",
];

const services = [
  "Sistemas empresariales",
  "APIs RESTful",
  "Dashboards interactivos",
  "Autenticación y autorización",
  "Roles y permisos",
  "Multiusuario",
  "Bases de datos complejas",
  "Integraciones externas",
  "E-commerce",
  "Sistemas administrativos",
  "Automatizaciones backend",
];

export function LaravelSection() {
  return (
    <section id="laravel" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            LARAVEL
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Laravel — Aplicaciones construidas
            <br />
            <span className="text-muted-foreground">desde cero</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Desarrollo sistemas web y aplicaciones empresariales desde la
            arquitectura hasta producción.
          </p>
        </div>

        {/* Pipeline */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {pipeline.map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <div className="px-4 py-2 rounded-lg bg-secondary border border-border text-xs font-mono text-muted-foreground">
                  {step}
                </div>
                {i < pipeline.length - 1 && (
                  <span className="text-muted-foreground/30 hidden sm:inline">
                    ↓
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {services.map((service) => (
            <Card key={service} className="group hover:border-primary/20 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary/40 group-hover:bg-primary transition-colors" />
                  <span className="text-sm">{service}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
