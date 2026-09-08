"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Settings,
  Wrench,
  Code2,
  Rocket,
  ArrowRight,
} from "lucide-react";

const categories = [
  {
    icon: Settings,
    title: "ADMINISTRATIVO",
    items: [
      "Administración",
      "Usuarios",
      "Roles",
      "Contenido",
      "Configuración",
      "Menús",
      "Categorías",
      "Medios",
      "WooCommerce",
    ],
  },
  {
    icon: Wrench,
    title: "OPERACIONAL",
    items: [
      "Mantenimiento",
      "Actualizaciones",
      "Backups",
      "Optimización",
      "Gestión de contenido",
      "Corrección de problemas",
      "Migraciones",
      "Mejoras continuas",
    ],
  },
  {
    icon: Code2,
    title: "TÉCNICO",
    items: [
      "PHP",
      "MySQL",
      "DNS",
      "SSL",
      "Hosting",
      "Plesk",
      "cPanel",
      "Cloudflare",
      "SMTP",
      "APIs",
      "Debugging",
      "Seguridad",
      "Performance",
    ],
  },
  {
    icon: Rocket,
    title: "DESARROLLO",
    items: [
      "Plugins",
      "Temas",
      "Custom Post Types",
      "WooCommerce",
      "APIs",
      "Automatizaciones",
      "Integraciones",
      "Funcionalidades personalizadas",
    ],
  },
];

export function WordPressSection() {
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <section id="wordpress" className="py-20 lg:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            WORDPRESS
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            WordPress, desde la administración
            <br />
            <span className="text-muted-foreground">hasta el desarrollo avanzado</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            WordPress puede abordarse desde distintos niveles. Puedo ayudarte con
            cualquiera de ellos.
          </p>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat, i) => (
            <button
              key={cat.title}
              onClick={() => setActiveCategory(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeCategory === i
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              }`}
            >
              <cat.icon className="h-4 w-4" />
              {cat.title}
            </button>
          ))}
        </div>

        {/* Active category items */}
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <div className="flex items-center gap-3">
              {(() => {
                const Icon = categories[activeCategory].icon;
                return <Icon className="h-6 w-6" />;
              })()}
              <CardTitle>{categories[activeCategory].title}</CardTitle>
            </div>
            <CardDescription>
              Servicios incluidos en esta categoría
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categories[activeCategory].items.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50 text-sm"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* WordPress Development sub-section */}
        <div className="mt-20">
          <div className="text-center mb-10">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              WordPress a medida
            </h3>
            <p className="text-muted-foreground italic">
              &ldquo;Cuando una funcionalidad no existe, la desarrollo.&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              "Plugin personalizado",
              "Theme personalizado",
              "WooCommerce",
              "API Integration",
              "Custom Dashboard",
              "Automation",
              "Custom Features",
              "Performance",
            ].map((feature) => (
              <div
                key={feature}
                className="px-4 py-3 rounded-xl border border-border bg-card text-center text-sm font-medium hover:border-primary/30 transition-colors"
              >
                {feature}
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button asChild>
              <Link href="/cotizar">
                Necesito ayuda con WordPress
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
