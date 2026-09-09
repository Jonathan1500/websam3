import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { pageMetadata } from "@/lib/seo";
import {
  ArrowRight,
  Settings,
  Server,
  Layers,
  Brain,
  Workflow,
  ShoppingCart,
} from "lucide-react";

export const metadata: Metadata = pageMetadata({
  title: "Base de conocimiento técnico",
  description:
    "Artículos técnicos sobre desarrollo web, WordPress, Laravel, Next.js, inteligencia artificial y automatización.",
  path: "/knowledge",
});

const articles = [
  {
    icon: Settings,
    title: "WordPress",
    slug: "wordpress",
    description:
      "Guía completa de desarrollo WordPress: plugins, temas, WooCommerce, rendimiento y seguridad.",
    tags: ["CMS", "Plugins", "WooCommerce"],
  },
  {
    icon: Server,
    title: "Laravel",
    slug: "laravel",
    description:
      "Laravel para sistemas empresariales: MVC, APIs RESTful, autenticación y escalabilidad.",
    tags: ["PHP", "MVC", "APIs"],
  },
  {
    icon: Layers,
    title: "Next.js",
    slug: "nextjs",
    description:
      "Next.js para aplicaciones web modernas: SSR, SSG, App Router y TypeScript.",
    tags: ["React", "SSR", "TypeScript"],
  },
  {
    icon: Brain,
    title: "Inteligencia Artificial",
    slug: "inteligencia-artificial",
    description:
      "IA para negocios: chatbots, RAG, LLMs, automatización inteligente y casos de uso reales.",
    tags: ["LLMs", "RAG", "Chatbots"],
  },
  {
    icon: Workflow,
    title: "Automatización",
    slug: "automatizacion",
    description:
      "Automatización de procesos empresariales: herramientas, flujos de trabajo e integraciones.",
    tags: ["Procesos", "Integraciones", "Eficiencia"],
  },
  {
    icon: ShoppingCart,
    title: "WooCommerce",
    slug: "woocommerce",
    description:
      "WooCommerce personalizado: APIs, pasarelas de pago, inventario y rendimiento.",
    tags: ["E-commerce", "Pasarelas de pago", "Inventario"],
  },
];

export default function KnowledgePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <Badge variant="outline" className="mb-4 text-xs font-mono">
              KNOWLEDGE BASE
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Base de Conocimiento
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Artículos técnicos y guías prácticas sobre las tecnologías que uso
              para construir soluciones digitales.
            </p>
          </div>
        </section>

        <section className="py-12 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/knowledge/${article.slug}`}
                  className="group"
                >
                  <Card className="h-full hover:shadow-md hover:border-primary/20 transition-all duration-300">
                    <CardHeader>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary group-hover:bg-primary/5 transition-colors mb-2">
                        <article.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <CardTitle className="text-lg">{article.title}</CardTitle>
                      <CardDescription>{article.description}</CardDescription>
                    </CardHeader>
                    <div className="px-6 pb-6">
                      <div className="flex flex-wrap gap-2 mb-4">
                        {article.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                        Leer artículo
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
