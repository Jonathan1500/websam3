import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProcessSection } from "@/components/sections/process";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Proceso de Trabajo",
  description:
    "Metodología de trabajo: de la idea a producción. Discovery, análisis, arquitectura, desarrollo, testing y soporte continuo.",
  alternates: {
    canonical: `${siteUrl}/proceso`,
  },
  openGraph: {
    title: "Proceso de Trabajo | SamDevGT",
    description: "De la idea a producción con un proceso claro y transparente.",
    url: `${siteUrl}/proceso`,
  },
};

export default function ProcesoPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              METODOLOGIA
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Proceso de trabajo
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Un proceso claro y transparente para cada proyecto. De la idea a
              producción sin sorpresas.
            </p>
          </div>
        </section>

        <ProcessSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Listo para empezar tu proyecto?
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
