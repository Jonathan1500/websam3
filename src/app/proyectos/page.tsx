import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PortfolioSection, type PublicProject } from "@/components/sections/portfolio";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const revalidate = 60;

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

async function getCompletedProjects(): Promise<PublicProject[]> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (
      !url ||
      !key ||
      url === "https://placeholder.supabase.co" ||
      key === "placeholder-anon-key"
    ) {
      return [];
    }

    // Cliente anon sin cookies: compatible con ISR/estático. La lectura
    // pública está limitada por RLS a proyectos finalizados (migración 008).
    const supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data, error } = await supabase
      .from("projects")
      .select("id, name, description, technology, start_date, end_date")
      .eq("status", "completed")
      .order("end_date", { ascending: false, nullsFirst: false })
      .limit(24);

    if (error) {
      console.error("[Proyectos] query error:", error.message);
      return [];
    }
    return (data ?? []) as PublicProject[];
  } catch {
    return [];
  }
}

export default async function ProyectosPage() {
  const projects = await getCompletedProjects();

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
              Casos reales finalizados: qué construí, con qué tecnologías y cuándo.
            </p>
          </div>
        </section>

        <PortfolioSection projects={projects} />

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
