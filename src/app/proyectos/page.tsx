import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PortfolioSection } from "@/components/sections/portfolio";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Proyectos y Portafolio",
  description:
    "Portafolio de proyectos: soluciones web con WordPress, Laravel, Next.js, IA y automatización. Pronto casos reales documentados.",
  alternates: {
    canonical: `${siteUrl}/proyectos`,
  },
  openGraph: {
    title: "Proyectos y Portafolio | SamDevGT",
    description: "Portafolio de proyectos y soluciones desarrolladas.",
    url: `${siteUrl}/proyectos`,
  },
};

export default function ProyectosPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              PORTAFOLIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Proyectos
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Pronto compartiré aquí casos reales: problema, solución y resultados.
            </p>
          </div>
        </section>

        <PortfolioSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Tienes un proyecto en mente?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotizacion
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
