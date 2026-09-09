import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Cpu,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { WebPageJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({
  title: "Sobre mí",
  description:
    "Jonathan Motta (SamDevGT): Software Engineer y desarrollador web Full Stack en Guatemala, especializado en WordPress, Laravel y aplicaciones con IA.",
  path: "/sobre-mi",
  keywords: [
    "Jonathan Motta",
    "SamDevGT",
    "desarrollador web Guatemala",
    "Software Engineer Guatemala",
  ],
});

const LINKEDIN_URL = "https://www.linkedin.com/in/jonathan-motta-72283823";

const experience = [
  {
    role: "Software Engineer II",
    company: "Empresa privada de ciberseguridad",
    note: "Rol actual",
  },
  {
    role: "WordPress Developer & Support Engineer",
    company: "Media House Guatemala",
    note: null,
  },
  {
    role: "Desarrollador web",
    company: "Allied Global",
    note: null,
  },
  {
    role: "Programador y Desarrollador Web",
    company: "Mister Baterías",
    note: null,
  },
  {
    role: "Web Developer",
    company: "SolucionWeb.com",
    note: null,
  },
];

const stack = [
  "WordPress",
  "WooCommerce",
  "Laravel",
  "FilamentPHP",
  "PHP",
  "JavaScript",
  "jQuery",
  "Next.js",
  "React",
  "HTML5",
  "CSS",
  "Elementor",
  "Gutenberg",
  "APIs REST",
  "Pasarelas de pago",
  "Git / GitHub",
];

export default function SobreMiPage() {
  return (
    <>
      <WebPageJsonLd
        title="Sobre mí — Jonathan Motta (SamDevGT)"
        description="Jonathan Motta (SamDevGT): Software Engineer y desarrollador web Full Stack en Guatemala, especializado en WordPress, Laravel y aplicaciones con IA."
        path="/sobre-mi"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Sobre mí" }]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            "@id": `${siteUrl}/sobre-mi#person`,
            name: "Jonathan Motta",
            alternateName: "SamDevGT",
            url: `${siteUrl}/sobre-mi`,
            image: `${siteUrl}/og-image.png`,
            jobTitle: "Software Engineer II",
            description:
              "Desarrollador web Full Stack en Guatemala con especialización en WordPress y Laravel. Crea sitios corporativos, tiendas en línea y sistemas personalizados.",
            address: {
              "@type": "PostalAddress",
              addressCountry: "GT",
              addressLocality: "Guatemala",
            },
            sameAs: [
              LINKEDIN_URL,
              "https://github.com/Jonathan1500",
              siteUrl,
            ],
            knowsAbout: [
              "WordPress",
              "WooCommerce",
              "Laravel",
              "FilamentPHP",
              "PHP",
              "JavaScript",
              "jQuery",
              "Next.js",
              "React",
              "APIs REST",
              "Pasarelas de pago",
            ],
          }),
        }}
      />
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground mb-8"
            >
              <Link href="/" className="hover:text-foreground transition-colors">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-foreground">Sobre mí</span>
            </nav>
            <Badge variant="outline" className="mb-4 text-xs font-mono">
              SOBRE MÍ
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Jonathan Motta — SamDevGT
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Software Engineer y desarrollador web Full Stack en Guatemala,
              especializado en WordPress y Laravel.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              Guatemala · trabajo remoto disponible
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Desde 2009 · {new Date().getFullYear() - 2009}+ años de experiencia en desarrollo web
            </p>
          </div>
        </section>

        <section className="pb-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Quién soy
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Soy desarrollador web Full Stack con especialización en
                  WordPress y Laravel. Creo sitios web corporativos, tiendas en
                  línea y sistemas personalizados, desde la personalización
                  avanzada con constructores como Elementor, Gutenberg y Visual
                  Composer hasta el desarrollo de temas y plugins a medida.
                </p>
                <p>
                  Manejo PHP, JavaScript, jQuery, HTML5 y CSS para
                  personalizaciones avanzadas, integraciones con APIs,
                  webservices y pasarelas de pago. También desarrollo
                  aplicaciones internas con Laravel y FilamentPHP. Trabajo con
                  control de versiones (Git/GitHub), despliegues en staging y
                  producción, y aplico buenas prácticas para garantizar
                  proyectos escalables, seguros y bien optimizados.
                </p>
                <p>
                  A través de{" "}
                  <Link
                    href="/servicios"
                    className="text-primary hover:underline"
                  >
                    SamDevGT
                  </Link>{" "}
                  combino esa experiencia con desarrollo moderno (Next.js,
                  React) e integraciones de inteligencia artificial y
                  automatización para negocios en Guatemala y de forma remota.
                </p>
              </div>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                <Briefcase className="h-6 w-6 text-muted-foreground" />
                Experiencia
              </h2>
              <div className="space-y-3">
                {experience.map((job) => (
                  <Card key={`${job.role}-${job.company}`}>
                    <CardContent className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 p-5">
                      <div className="flex-1">
                        <p className="font-semibold">{job.role}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.company}
                        </p>
                      </div>
                      {job.note && (
                        <Badge variant="secondary" className="w-fit text-xs">
                          {job.note}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Historial profesional completo y verificable en{" "}
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="text-primary hover:underline"
                >
                  mi perfil de LinkedIn
                </a>
                .
              </p>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                <Cpu className="h-6 w-6 text-muted-foreground" />
                Tecnologías
              </h2>
              <div className="flex flex-wrap gap-2">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-lg text-sm bg-secondary text-muted-foreground font-mono"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                <GraduationCap className="h-6 w-6 text-muted-foreground" />
                Certificaciones
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <Card>
                  <CardContent className="p-5">
                    <p className="font-semibold">HTML5</p>
                    <p className="text-sm text-muted-foreground">UVG</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <p className="font-semibold">Iniciación al desarrollo con IA</p>
                    <p className="text-sm text-muted-foreground">Big School</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                <GraduationCap className="h-6 w-6 text-muted-foreground" />
                Cómo trabajo
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Cada proyecto sigue un proceso claro: descubrimiento,
                propuesta técnica, desarrollo por iteraciones, pruebas,
                despliegue y soporte. Conoce el detalle en la{" "}
                <Link href="/proceso" className="text-primary hover:underline">
                  página de proceso
                </Link>{" "}
                y revisa trabajo real en los{" "}
                <Link
                  href="/casos-de-estudio"
                  className="text-primary hover:underline"
                >
                  casos de estudio
                </Link>
                .
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button size="lg" asChild>
                  <Link href="/cotizar">
                    Solicitar cotización
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/contacto">Contactar</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
