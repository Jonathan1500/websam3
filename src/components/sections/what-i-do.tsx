"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Hammer, Zap, Plug, Brain, Gauge } from "lucide-react";

const capabilities = [
  {
    icon: Hammer,
    title: "BUILD",
    description: "Construcción de sistemas completos, desde aplicaciones web hasta plataformas empresariales.",
  },
  {
    icon: Zap,
    title: "AUTOMATE",
    description: "Automatización de procesos manuales que consumen tiempo y recursos.",
  },
  {
    icon: Plug,
    title: "INTEGRATE",
    description: "Integración de plataformas, APIs y servicios para crear ecosistemas conectados.",
  },
  {
    icon: Brain,
    title: "INTELLIGENCE",
    description: "Incorporación de inteligencia artificial para análisis, predicciones y automatización.",
  },
  {
    icon: Gauge,
    title: "OPTIMIZE",
    description: "Optimización de sistemas existentes para mejorar rendimiento, costo y experiencia.",
  },
];

export function WhatIDo() {
  return (
    <section id="soluciones" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            No solo desarrollo sitios web.
            <br />
            <span className="text-muted-foreground">Construyo soluciones.</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Puedo trabajar desde una modificación puntual hasta el desarrollo
            completo de una plataforma. Cada proyecto se aborda con la tecnología
            adecuada.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((cap) => (
            <Card key={cap.title} className="group hover:shadow-md hover:border-primary/20 transition-all duration-300">
              <CardHeader>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary group-hover:bg-primary/5 transition-colors mb-2">
                  <cap.icon className="h-6 w-6 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <CardTitle className="text-lg font-mono">{cap.title}</CardTitle>
                <CardDescription>{cap.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
