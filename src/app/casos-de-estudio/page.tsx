import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { caseStudies } from "@/data/case-studies";

export const metadata: Metadata = {
  title: "Casos de Estudio",
  description:
    "Proyectos de desarrollo web, WordPress, Laravel y soluciones con inteligencia artificial.",
  openGraph: {
    title: "Casos de Estudio | SamDevGT",
    description:
      "Proyectos de desarrollo web, WordPress, Laravel y soluciones con inteligencia artificial.",
  },
};

const categoryLabels: Record<string, string> = {
  wordpress: "WordPress",
  laravel: "Laravel",
  nextjs: "Next.js",
  ai: "Inteligencia Artificial",
  automation: "Automatización",
};

export default function CasosDeEstudioPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-4">
              CASOS DE ESTUDIO
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Proyectos reales, resultados medibles
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Cada caso de estudio documenta el problema, la solución y los
              resultados obtenidos. Proyectos demo que muestran mi enfoque y
              capacidades técnicas.
            </p>
          </div>
        </section>

        <section className="pb-20 lg:pb-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {caseStudies.map((cs) => (
                <Link key={cs.slug} href={`/casos-de-estudio/${cs.slug}`} className="group">
                  <Card className="h-full hover:shadow-md hover:border-primary/20 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="text-xs font-mono">
                          {categoryLabels[cs.category] ?? cs.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs font-mono">
                          DEMO
                        </Badge>
                      </div>
                      <h2 className="text-lg font-semibold mb-3 group-hover:text-primary transition-colors">
                        {cs.title}
                      </h2>

                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="text-muted-foreground text-xs font-mono">
                            PROBLEMA
                          </span>
                          <p className="mt-1 line-clamp-2">{cs.problem}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-xs font-mono">
                            RESULTADO
                          </span>
                          <p className="mt-1 line-clamp-2">{cs.result}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-4 mb-4">
                        {cs.technologies.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded text-xs bg-secondary text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                        {cs.technologies.length > 4 && (
                          <span className="px-2 py-0.5 rounded text-xs bg-secondary text-muted-foreground">
                            +{cs.technologies.length - 4}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                        Ver caso de estudio
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground mb-6">
              ¿Tienes un proyecto en mente? Estos son ejemplos de lo que puedo
              construir.
            </p>
            <Button size="lg" asChild>
              <Link href="/cotizar">
                Solicitar cotización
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
