import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChevronRight } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { WebPageJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidad",
  description:
    "Política de privacidad de SamDevGT: qué datos se recopilan en formularios de contacto y cotización, y cómo se utilizan.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <>
      <WebPageJsonLd
        title="Política de privacidad"
        description="Política de privacidad de SamDevGT: qué datos se recopilan y cómo se utilizan."
        path="/privacidad"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Privacidad" },
        ]}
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
              <span className="text-foreground">Privacidad</span>
            </nav>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Política de privacidad
            </h1>
            <p className="text-lg text-muted-foreground">
              Cómo se tratan los datos que compartes a través de este sitio.
            </p>
          </div>
        </section>
        <section className="pb-20 lg:pb-32">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Datos que se recopilan
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Al usar los formularios de contacto o cotización se solicitan
                datos como nombre, correo electrónico y detalles del proyecto.
                Estos datos se utilizan únicamente para responder a tu solicitud
                y preparar propuestas.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Uso de los datos
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Los datos no se venden ni se comparten con terceros con fines
                publicitarios. Solo se conservan el tiempo necesario para dar
                seguimiento a tu solicitud.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Cookies y analítica
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Este sitio puede usar almacenamiento local del navegador para
                preferencias de interfaz. Si se habilita analítica, será con
                herramientas que respeten la privacidad y sin identificación
                personal.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-3">
                Contacto
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Para solicitar la corrección o eliminación de tus datos, escribe
                desde la{" "}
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
