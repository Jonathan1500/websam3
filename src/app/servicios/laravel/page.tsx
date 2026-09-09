import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LaravelSection } from "@/components/sections/laravel";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight } from "lucide-react";
import { WebPageJsonLd, ServiceJsonLd } from "@/components/seo/json-ld";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Desarrollo Laravel en Guatemala | Aplicaciones Empresariales y APIs",
  description:
    "Desarrollo de aplicaciones empresariales con Laravel en Guatemala: APIs RESTful, dashboards, autenticación, roles y permisos. Soluciones backend robustas.",
  alternates: {
    canonical: `${siteUrl}/servicios/laravel`,
  },
  openGraph: {
    title: "Desarrollo Laravel en Guatemala | SamDevGT",
    description:
      "Aplicaciones empresariales con Laravel: APIs, dashboards, autenticación y más.",
    url: `${siteUrl}/servicios/laravel`,
  },
};

export default function LaravelPage() {
  return (
    <>
      <WebPageJsonLd
        title="Desarrollo Laravel en Guatemala"
        description="Desarrollo de aplicaciones empresariales con Laravel en Guatemala: APIs RESTful, dashboards, autenticación, roles y permisos."
        path="/servicios/laravel"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Servicios", href: "/servicios" },
          { label: "Laravel" },
        ]}
      />
      <ServiceJsonLd
        name="Desarrollo Laravel"
        description="Aplicaciones empresariales con Laravel: APIs RESTful, dashboards, autenticación, roles y permisos."
        path="/servicios/laravel"
        serviceType="Desarrollo Laravel"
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
              <span className="text-foreground">Laravel</span>
            </nav>
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              SERVICIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Laravel Development
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Aplicaciones empresariales construidas desde cero: APIs RESTful,
              dashboards, autenticación, roles y permisos.
            </p>
          </div>
        </section>

        <LaravelSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Necesitas una aplicación Laravel?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotizacion para Laravel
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
