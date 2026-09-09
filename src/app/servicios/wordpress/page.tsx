import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WordPressSection } from "@/components/sections/wordpress";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight } from "lucide-react";
import { WebPageJsonLd, ServiceJsonLd } from "@/components/seo/json-ld";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Desarrollo WordPress en Guatemala | Plugins, Temas y WooCommerce",
  description:
    "Desarrollo WordPress avanzado en Guatemala: plugins personalizados, temas a medida, WooCommerce, optimización y mantenimiento. Soluciones para tu sitio web.",
  alternates: {
    canonical: `${siteUrl}/servicios/wordpress`,
  },
  openGraph: {
    title: "Desarrollo WordPress en Guatemala | SamDevGT",
    description:
      "Plugins, temas personalizados, WooCommerce y desarrollo avanzado de WordPress.",
    url: `${siteUrl}/servicios/wordpress`,
  },
};

export default function WordPressPage() {
  return (
    <>
      <WebPageJsonLd
        title="Desarrollo WordPress en Guatemala"
        description="Desarrollo WordPress avanzado en Guatemala: plugins personalizados, temas a medida, WooCommerce, optimización y mantenimiento."
        path="/servicios/wordpress"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Servicios", href: "/servicios" },
          { label: "WordPress" },
        ]}
      />
      <ServiceJsonLd
        name="Desarrollo WordPress"
        description="Plugins personalizados, temas a medida, WooCommerce, optimización y mantenimiento de sitios WordPress."
        path="/servicios/wordpress"
        serviceType="Desarrollo WordPress"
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
              <span className="text-foreground">WordPress</span>
            </nav>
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
