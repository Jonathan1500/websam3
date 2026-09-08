"use client";

import { Badge } from "@/components/ui/badge";
import {
  Code2,
  Layers,
  Brain,
  Zap,
  Wrench,
  TrendingUp,
  MessageCircle,
  Target,
  LifeBuoy,
} from "lucide-react";

const reasons = [
  {
    icon: Code2,
    title: "Desarrollo personalizado",
    description: "Cada proyecto se construye desde cero, adaptado a tus necesidades.",
  },
  {
    icon: Layers,
    title: "Full Stack",
    description: "Domino frontend, backend, base de datos e infraestructura.",
  },
  {
    icon: Brain,
    title: "IA integrada",
    description: "Puedo incorporar inteligencia artificial en cualquier solución.",
  },
  {
    icon: Zap,
    title: "Automatización",
    description: "Convierto procesos manuales en sistemas automáticos.",
  },
  {
    icon: Wrench,
    title: "Código mantenible",
    description: "Código limpio, documentado y escalable.",
  },
  {
    icon: TrendingUp,
    title: "Arquitectura escalable",
    description: "Soluciones diseñadas para crecer con tu negocio.",
  },
  {
    icon: MessageCircle,
    title: "Comunicación directa",
    description: "Contacto directo con el desarrollador, sin intermediarios.",
  },
  {
    icon: Target,
    title: "Orientado al negocio",
    description: "Entiendo tus objetivos y traduzco tecnología en resultados.",
  },
  {
    icon: LifeBuoy,
    title: "Soporte técnico",
    description: "Acompañamiento continuo después del lanzamiento.",
  },
];

export function WhyMeSection() {
  return (
    <section className="py-20 lg:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            DIFERENCIAL
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            ¿Por qué trabajar conmigo?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {reasons.map((reason) => (
            <div
              key={reason.title}
              className="flex gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-colors"
            >
              <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-lg bg-secondary">
                <reason.icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-1">{reason.title}</h3>
                <p className="text-xs text-muted-foreground">{reason.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
