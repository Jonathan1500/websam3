import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AutomationSection } from "@/components/sections/automation";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight } from "lucide-react";
import { WebPageJsonLd, ServiceJsonLd } from "@/components/seo/json-ld";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Automatización de Procesos en Guatemala | Sistemas Automáticos",
  description:
    "Automatización de procesos manuales en Guatemala: leads, cotizaciones, reportes, notificaciones e integraciones entre plataformas.",
  alternates: {
    canonical: `${siteUrl}/servicios/automatizacion`,
  },
  openGraph: {
    title: "Automatización de Procesos | SamDevGT",
    description:
      "Convierte procesos manuales en sistemas automáticos.",
    url: `${siteUrl}/servicios/automatizacion`,
  },
};

export default function AutomatizacionPage() {
  return (
    <>
      <WebPageJsonLd
        title="Automatización de procesos en Guatemala"
        description="Automatización de procesos empresariales en Guatemala: flujos automáticos, integraciones API y notificaciones."
        path="/servicios/automatizacion"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Servicios", href: "/servicios" },
          { label: "Automatización" },
        ]}
      />
      <ServiceJsonLd
        name="Automatización de Procesos"
        description="Automatización de procesos empresariales: flujos automáticos, leads, notificaciones e integraciones API."
        path="/servicios/automatizacion"
        serviceType="Automatización de Procesos"
      />
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground mb-8"
            >
              <Link href="/" className="hover:text-foreground transition-colors">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href="/servicios"
                className="hover:text-foreground transition-colors"
              >
                Servicios
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-foreground">Automatización</span>
            </nav>
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              SERVICIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Automatizacion
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Convierte procesos manuales en sistemas automáticos: leads,
              cotizaciones, reportes, notificaciones e integraciones.
            </p>
          </div>
        </section>

        <AutomationSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Necesitas automatizar un proceso?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotizacion para automatizacion
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
