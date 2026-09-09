import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { NextjsSection } from "@/components/sections/nextjs";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight } from "lucide-react";
import { WebPageJsonLd, ServiceJsonLd } from "@/components/seo/json-ld";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Desarrollo Next.js en Guatemala | Aplicaciones Web Modernas",
  description:
    "Desarrollo de aplicaciones web modernas con Next.js en Guatemala: SSR, TypeScript, Tailwind CSS, Supabase. Experiencias web rápidas y escalables.",
  alternates: {
    canonical: `${siteUrl}/servicios/nextjs`,
  },
  openGraph: {
    title: "Desarrollo Next.js en Guatemala | SamDevGT",
    description:
      "Aplicaciones web modernas con Next.js, TypeScript y Tailwind CSS.",
    url: `${siteUrl}/servicios/nextjs`,
  },
};

export default function NextjsPage() {
  return (
    <>
      <WebPageJsonLd
        title="Desarrollo Next.js en Guatemala"
        description="Aplicaciones web modernas con Next.js en Guatemala: SSR, SSG, App Router, TypeScript y rendimiento."
        path="/servicios/nextjs"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Servicios", href: "/servicios" },
          { label: "Next.js" },
        ]}
      />
      <ServiceJsonLd
        name="Desarrollo Next.js"
        description="Aplicaciones web modernas con Next.js: SSR, SSG, App Router, TypeScript y React."
        path="/servicios/nextjs"
        serviceType="Desarrollo Next.js"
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
              <span className="text-foreground">Next.js</span>
            </nav>
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              SERVICIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Next.js Development
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Aplicaciones web modernas, rápidas y escalables con SSR,
              TypeScript, Tailwind CSS y Supabase.
            </p>
          </div>
        </section>

        <NextjsSection />

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Necesitas una aplicación Next.js?
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotizacion para Next.js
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
