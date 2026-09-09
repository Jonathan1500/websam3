import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChevronRight } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { WebPageJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({
  title: "Términos del servicio",
  description:
    "Términos del servicio de SamDevGT: alcance de los servicios de desarrollo web, cotizaciones, propiedad del trabajo y soporte.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <>
      <WebPageJsonLd
        title="Términos del servicio"
        description="Términos del servicio de SamDevGT: alcance, cotizaciones, propiedad del trabajo y soporte."
        path="/terminos"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Términos" }]}
      />
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-12">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8"
            >
              <Link href="/" className="hover:text-foreground transition-colors">
                Inicio
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-foreground">Términos</span>
            </nav>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Términos del servicio
            </h1>
            <p className="text-lg text-muted-foreground">
              Condiciones generales para trabajar en tu proyecto.
            </p>
          </div>
        </section>
        <section className="pb-20 lg:pb-32">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Servicios
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Desarrollo web Full Stack, WordPress, WooCommerce, Laravel,
                Next.js, integraciones de inteligencia artificial y
                automatización, según lo descrito en la{" "}
                <Link
                  href="/servicios"
                  className="text-primary hover:underline"
                >
                  página de servicios
                </Link>
                . Cada proyecto se define por escrito antes de iniciar.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Cotizaciones
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Las cotizaciones solicitadas en la{" "}
                <Link href="/cotizar" className="text-primary hover:underline">
                  página de cotización
                </Link>{" "}
                son estimaciones basadas en la información proporcionada. El
                alcance final, cronograma y precio se confirman en una propuesta
                antes de comenzar.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Propiedad del trabajo
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Al completar el pago acordado, el cliente recibe los derechos
                sobre el trabajo personalizado desarrollado para su proyecto,
                excluyendo herramientas, librerías y componentes genéricos
                reutilizables.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Soporte
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                El soporte posterior al lanzamiento se acuerda por proyecto.
                Para consultas, usa la{" "}
                <Link
                  href="/contacto"
                  className="text-primary hover:underline"
                >
                  página de contacto
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
