"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const pipeline = ["NEXT.JS", "API", "SERVICES", "SUPABASE"];

const services = [
  "Aplicaciones web",
  "SaaS platforms",
  "Dashboards",
  "Server-Side Rendering",
  "API Routes",
  "Frontend moderno",
  "TypeScript",
  "Tailwind CSS",
  "Integraciones",
  "Autenticación",
];

export function NextjsSection() {
  return (
    <section id="nextjs" className="py-20 lg:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            NEXT.JS
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Next.js — Experiencias web
            <br />
            <span className="text-muted-foreground">modernas</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Aplicaciones web rápidas, escalables y optimizadas para SEO con el
            framework React más completo.
          </p>
        </div>

        {/* Pipeline */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          {pipeline.map((step, i) => (
            <div key={step} className="flex items-center gap-4">
              <div className="px-6 py-3 rounded-xl bg-card border border-border text-sm font-mono">
                {step}
              </div>
              {i < pipeline.length - 1 && (
                <span className="text-muted-foreground/30">→</span>
              )}
            </div>
          ))}
        </div>

        {/* Services */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 max-w-4xl mx-auto">
          {services.map((service) => (
            <div
              key={service}
              className="px-4 py-3 rounded-xl bg-card border border-border text-center text-sm hover:border-primary/30 transition-colors"
            >
              {service}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
