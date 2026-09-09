import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { CTASection } from "@/components/sections/cta";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Settings, Server, Layers, Brain, Workflow } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  // `absolute` evita que el template "%s | SamDevGT" duplique la marca.
  title: {
    absolute:
      "SamDevGT | Desarrollador Full Stack en Guatemala — WordPress, Laravel e IA",
  },
  description:
    "SamDevGT: desarrollador web Full Stack en Guatemala especializado en WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización. Trabajo remoto disponible.",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "SamDevGT — Desarrollador Web Full Stack en Guatemala",
    description:
      "WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización.",
    url: siteUrl,
  },
};

const quickServices = [
  {
    icon: Settings,
    title: "WordPress",
    description: "Plugins, temas, WooCommerce y desarrollo avanzado.",
    href: "/servicios/wordpress",
  },
  {
    icon: Server,
    title: "Laravel",
    description: "Aplicaciones empresariales, APIs y dashboards.",
    href: "/servicios/laravel",
  },
  {
    icon: Layers,
    title: "Next.js",
    description: "Apps web modernas con SSR, TypeScript y Tailwind.",
    href: "/servicios/nextjs",
  },
  {
    icon: Brain,
    title: "IA",
    description: "Chatbots, LLMs, RAG y análisis de documentos.",
    href: "/servicios/ia",
  },
  {
    icon: Workflow,
    title: "Automatización",
    description: "Procesos automáticos, leads y notificaciones.",
    href: "/servicios/automatizacion",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />

        <section className="py-20 lg:py-32" aria-label="Servicios">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4 text-xs font-mono">
                SERVICIOS
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Soluciones para cada necesidad
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Explora mis servicios o solicita una cotización directa.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {quickServices.map((service) => (
                <Link key={service.title} href={service.href} className="group">
                  <Card className="h-full hover:shadow-md hover:border-primary/20 transition-all duration-300">
                    <CardHeader>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary group-hover:bg-primary/5 transition-colors mb-2">
                        <service.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <CardTitle className="text-lg">{service.title}</CardTitle>
                      <CardDescription>{service.description}</CardDescription>
                    </CardHeader>
                    <div className="px-6 pb-6">
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                        Ver detalles
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}

              <Link href="/servicios" className="group">
                <Card className="h-full hover:shadow-md hover:border-primary/20 transition-all duration-300 border-dashed">
                  <CardHeader className="items-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary group-hover:bg-primary/5 transition-colors mb-2">
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                    <CardTitle className="text-lg">Ver todos</CardTitle>
                    <CardDescription>
                      Explora todos los servicios disponibles
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </div>
          </div>
        </section>

        <CTASection />
      </main>
      <Footer />
    </>
  );
}
