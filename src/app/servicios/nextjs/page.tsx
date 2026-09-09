import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { NextjsSection } from "@/components/sections/nextjs";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Next.js Development",
  description:
    "Desarrollo de aplicaciones web modernas con Next.js: SSR, TypeScript, Tailwind CSS, Supabase. Experiencias web rápidas y escalables.",
  openGraph: {
    title: "Next.js Development | SamDevGT",
    description:
      "Aplicaciones web modernas con Next.js, TypeScript y Tailwind CSS.",
  },
};

export default function NextjsPage() {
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
