"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Brain,
  MessageSquare,
  FileText,
  Zap,
  Database,
  Bot,
  BarChart3,
  Workflow,
} from "lucide-react";

const aiServices = [
  {
    icon: Bot,
    title: "AI Assistants",
    description: "Asistentes virtuales personalizados para tu negocio.",
  },
  {
    icon: MessageSquare,
    title: "Chatbots",
    description: "Chatbots inteligentes para atención al cliente y soporte.",
  },
  {
    icon: Zap,
    title: "Automatización",
    description: "Automatización de procesos con inteligencia artificial.",
  },
  {
    icon: Brain,
    title: "LLM Integration",
    description: "Integración de modelos de lenguaje en tus aplicaciones.",
  },
  {
    icon: FileText,
    title: "Análisis de documentos",
    description: "Extracción y análisis automático de información.",
  },
  {
    icon: Database,
    title: "RAG",
    description: "Retrieval-Augmented Generation para bases de conocimiento.",
  },
  {
    icon: BarChart3,
    title: "Generación de contenido",
    description: "Contenido generado por IA para marketing y comunicación.",
  },
  {
    icon: Workflow,
    title: "IA + WordPress/Laravel/Next.js",
    description: "Integración de IA en cualquier stack tecnológico.",
  },
];

const pipeline = [
  { label: "DATA", icon: "📊" },
  { label: "AI", icon: "🧠" },
  { label: "ANALYSIS", icon: "🔍" },
  { label: "DECISION", icon: "⚡" },
  { label: "ACTION", icon: "🚀" },
];

export function AISection() {
  return (
    <section id="ia" className="py-20 lg:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            AI ENGINE
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Inteligencia artificial que trabaja
            <br />
            <span className="text-muted-foreground">para tu negocio</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            La IA no solamente me ayuda a desarrollar. También puedo integrarla
            dentro de tus procesos y aplicaciones.
          </p>
        </div>

        {/* Pipeline */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-16">
          {pipeline.map((step, i) => (
            <div key={step.label} className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-xs font-mono">
                <span>{step.icon}</span>
                <span>{step.label}</span>
              </div>
              {i < pipeline.length - 1 && (
                <span className="text-muted-foreground/30">→</span>
              )}
            </div>
          ))}
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {aiServices.map((service) => (
            <Card key={service.title} className="group hover:shadow-md hover:border-primary/20 transition-all duration-300">
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary group-hover:bg-primary/5 transition-colors mb-2">
                  <service.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <CardTitle className="text-base">{service.title}</CardTitle>
                <CardDescription className="text-sm">
                  {service.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
