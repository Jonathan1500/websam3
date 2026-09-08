"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  MessageSquare,
  BarChart3,
  Bell,
  FileSearch,
  Link2,
  GitBranch,
  Mail,
} from "lucide-react";

const examples = [
  { icon: MessageSquare, label: "Leads" },
  { icon: FileText, label: "Cotizaciones" },
  { icon: Mail, label: "Atención al cliente" },
  { icon: BarChart3, label: "Reportes" },
  { icon: FileSearch, label: "Procesamiento de documentos" },
  { icon: Bell, label: "Notificaciones" },
  { icon: Link2, label: "Integraciones" },
  { icon: GitBranch, label: "Workflows" },
];

const pipeline = [
  { step: "CLIENTE", desc: "Interacción inicial" },
  { step: "FORMULARIO", desc: "Captura de datos" },
  { step: "IA", desc: "Análisis inteligente" },
  { step: "ANÁLISIS", desc: "Procesamiento" },
  { step: "AUTOMATION", desc: "Ejecución automática" },
  { step: "DATABASE", desc: "Almacenamiento" },
  { step: "NOTIFICATION", desc: "Alertas y notificaciones" },
];

export function AutomationSection() {
  return (
    <section id="automatizacion" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            AUTOMATION
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Convierte procesos manuales
            <br />
            <span className="text-muted-foreground">en sistemas automáticos</span>
          </h2>
        </div>

        {/* Pipeline */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="flex flex-col gap-4">
            {pipeline.map((item, i) => (
              <div key={item.step} className="flex items-center gap-4">
                <div className="flex-shrink-0 w-16 text-right">
                  <span className="text-xs font-mono text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex-shrink-0 h-px w-8 bg-border hidden sm:block" />
                <Card className="flex-1 max-w-md">
                  <CardContent className="p-4">
                    <div className="text-sm font-mono font-medium">{item.step}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Examples */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {examples.map((ex) => (
            <div
              key={ex.label}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/50 border border-border"
            >
              <ex.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{ex.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
