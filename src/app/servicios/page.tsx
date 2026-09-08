import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Settings,
  Code2,
  Server,
  Layers,
  Brain,
  Workflow,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Servicios de desarrollo web full stack: WordPress, Laravel, Next.js, inteligencia artificial y automatización de procesos.",
  openGraph: {
    title: "Servicios | Full Stack Developer + AI Solutions",
    description:
      "Desarrollo WordPress, Laravel, Next.js, IA y automatización de procesos.",
  },
};

const services = [
  {
    icon: Settings,
    title: "WordPress",
    description:
      "Desde administración y mantenimiento hasta desarrollo avanzado de plugins, temas personalizados y WooCommerce.",
    href: "/#wordpress",
    badge: "CMS",
    items: [
      "Plugins y temas personalizados",
      "WooCommerce a medida",
      "Optimización y seguridad",
      "Migraciones y backups",
    ],
  },
  {
    icon: Server,
    title: "Laravel",
    description:
      "Aplicaciones empresariales construidas desde cero: APIs RESTful, dashboards, autenticación, roles y permisos.",
    href: "/#laravel",
    badge: "BACKEND",
    items: [
      "Sistemas empresariales",
      "APIs RESTful",
      "Autenticación y autorización",
      "Bases de datos complejas",
    ],
  },
  {
    icon: Layers,
    title: "Next.js",
    description:
      "Aplicaciones web modernas, rápidas y escalables con SSR, TypeScript, Tailwind CSS y Supabase.",
    href: "/#nextjs",
    badge: "FULLSTACK",
    items: [
      "SaaS platforms",
      "Dashboards interactivos",
      "Server-Side Rendering",
      "TypeScript + Tailwind",
    ],
  },
  {
    icon: Brain,
    title: "Inteligencia Artificial",
    description:
      "Integración de IA en tus procesos: chatbots, asistentes virtuales, análisis de documentos, RAG y generación de contenido.",
    href: "/#ia",
    badge: "AI",
    items: [
      "AI Assistants y Chatbots",
      "Integración de LLMs",
      "RAG y bases de conocimiento",
      "Análisis de documentos",
    ],
  },
  {
    icon: Workflow,
    title: "Automatización",
    description:
      "Convierte procesos manuales en sistemas automáticos: leads, cotizaciones, reportes, notificaciones e integraciones.",
    href: "/#automatizacion",
    badge: "AUTOMATION",
    items: [
      "Captura y análisis de leads",
      "Workflows automatizados",
      "Notificaciones inteligentes",
      "Integraciones entre plataformas",
    ],
  },
  {
    icon: Code2,
    title: "Full Stack",
    description:
      "Desarrollo completo de frontend a backend: Next.js, Laravel, bases de datos, infraestructura e integraciones.",
    href: "/#fullstack",
    badge: "STACK",
    items: [
      "Frontend: Next.js, TypeScript, Tailwind",
      "Backend: Laravel, PHP, Node.js",
      "Database: Supabase, PostgreSQL, MySQL",
      "Infrastructure: Vercel, Cloudflare",
    ],
  },
];

export default function ServiciosPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-24 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 text-xs font-mono">
              SERVICIOS
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Soluciones completas para
              <br />
              <span className="text-muted-foreground">tu negocio digital</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Cada proyecto se aborda con la tecnología adecuada. Explora mis
              servicios o solicita una cotización personalizada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {services.map((service) => (
              <Link key={service.title} href={service.href} className="group">
                <Card className="h-full hover:shadow-md hover:border-primary/20 transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary group-hover:bg-primary/5 transition-colors">
                        <service.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <Badge variant="secondary" className="text-xs font-mono">
                        {service.badge}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                  <div className="px-6 pb-6">
                    <ul className="space-y-2">
                      {service.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-sm text-muted-foreground"
                        >
                          <div className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4">
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                        Ver sección
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              ¿No encuentras lo que necesitas?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotización personalizada
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
