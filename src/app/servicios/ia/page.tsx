import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AISection } from "@/components/sections/ai-section";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight } from "lucide-react";
import { WebPageJsonLd, ServiceJsonLd } from "@/components/seo/json-ld";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Inteligencia Artificial para Negocios en Guatemala | Chatbots, LLMs, RAG",
  description:
    "Integración de inteligencia artificial en tus procesos en Guatemala: chatbots, asistentes virtuales, análisis de documentos, RAG y generación de contenido.",
  alternates: {
    canonical: `${siteUrl}/servicios/ia`,
  },
  openGraph: {
    title: "Inteligencia Artificial para Negocios | SamDevGT",
    description:
      "IA para tu negocio: chatbots, LLMs, RAG, análisis de documentos y más.",
    url: `${siteUrl}/servicios/ia`,
  },
};

export default function IAPage() {
  return (
    <>
      <WebPageJsonLd
        title="Inteligencia artificial para negocios"
        description="Integración de inteligencia artificial en Guatemala: chatbots, LLMs, RAG y análisis de documentos."
        path="/servicios/ia"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Servicios", href: "/servicios" },
          { label: "Inteligencia Artificial" },
        ]}
      />
      <ServiceJsonLd
        name="Integración de Inteligencia Artificial"
        description="Chatbots, LLMs, RAG y análisis de documentos con inteligencia artificial para negocios."
        path="/servicios/ia"
        serviceType="Integración de Inteligencia Artificial"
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
              <span className="text-foreground">Inteligencia Artificial</span>
            </nav>
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              SERVICIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Inteligencia Artificial
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Integra IA en tus procesos y aplicaciones: chatbots, asistentes
              virtuales, análisis de documentos y más.
            </p>
          </div>
        </section>

        <AISection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Quieres integrar IA en tu negocio?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotizacion para IA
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
