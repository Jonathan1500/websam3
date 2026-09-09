import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getCaseStudyBySlug, getAllSlugs } from "@/data/case-studies";
import { siteUrl } from "@/lib/seo";

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudyBySlug(slug);
  if (!cs) return { title: "Caso de Estudio no encontrado" };

  return {
    title: cs.title,
    description: cs.problem,
    alternates: {
      canonical: `${siteUrl}/casos-de-estudio/${slug}`,
    },
    openGraph: {
      title: `${cs.title} | Caso de Estudio | SamDevGT`,
      description: cs.problem,
      url: `${siteUrl}/casos-de-estudio/${slug}`,
    },
  };
}

const categoryLabels: Record<string, string> = {
  wordpress: "WordPress",
  laravel: "Laravel",
  nextjs: "Next.js",
  ai: "Inteligencia Artificial",
  automation: "Automatización",
};

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cs = getCaseStudyBySlug(slug);

  if (!cs) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8">
              <Link href="/" className="hover:text-foreground transition-colors">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href="/casos-de-estudio"
                className="hover:text-foreground transition-colors"
              >
                Casos de Estudio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-foreground">{cs.title}</span>
            </nav>

            <div className="flex items-center gap-2 mb-4">
              <Badge variant="secondary" className="text-xs font-mono">
                {categoryLabels[cs.category] ?? cs.category}
              </Badge>
              <Badge variant="outline" className="text-xs font-mono">
                DEMO
              </Badge>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6">
              {cs.title}
            </h1>

            <div className="flex flex-wrap gap-1.5">
              {cs.technologies.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-lg text-xs bg-secondary text-muted-foreground font-mono"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-20 lg:pb-32">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-16">
              <div>
                <h2 className="text-xs font-mono text-muted-foreground tracking-widest mb-3">
                  EL PROBLEMA
                </h2>
                <p className="text-foreground leading-relaxed text-base">
                  {cs.problem}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-mono text-muted-foreground tracking-widest mb-3">
                  LA SOLUCIÓN
                </h2>
                <p className="text-foreground leading-relaxed text-base">
                  {cs.solution}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-mono text-muted-foreground tracking-widest mb-3">
                  FUNCIONALIDADES
                </h2>
                <ul className="space-y-2">
                  {cs.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-foreground"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-mono text-muted-foreground tracking-widest mb-3">
                  PROCESO
                </h2>
                <div className="space-y-4">
                  {cs.process.map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-border bg-card text-xs font-mono font-bold shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <p className="text-sm text-foreground leading-relaxed pt-1">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-mono text-muted-foreground tracking-widest mb-3">
                  RESULTADO
                </h2>
                <p className="text-foreground leading-relaxed text-base">
                  {cs.result}
                </p>
              </div>
            </div>

            <div className="mt-16 pt-12 border-t border-border text-center">
              <p className="text-muted-foreground mb-6">
                ¿Necesitas una solución similar para tu negocio?
              </p>
              <Button size="lg" asChild>
                <Link href="/cotizar">
                  Solicitar cotización
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
