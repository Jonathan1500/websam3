import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WordPressSection } from "@/components/sections/wordpress";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "WordPress Development",
  description:
    "Desarrollo WordPress avanzado: plugins, temas personalizados, WooCommerce, optimización y mantenimiento. Soluciones a medida para tu sitio web.",
  openGraph: {
    title: "WordPress Development | SamDevGT",
    description:
      "Desarrollo WordPress avanzado: plugins, temas personalizados, WooCommerce y más.",
  },
};

export default function WordPressPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              SERVICIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              WordPress Development
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Desde administración y mantenimiento hasta desarrollo avanzado de
              plugins, temas personalizados y WooCommerce.
            </p>
          </div>
        </section>

        <WordPressSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Necesitas una solución WordPress específica?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotizacion para WordPress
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
