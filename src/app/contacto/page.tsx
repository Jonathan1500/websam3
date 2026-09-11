import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { ContactForm } from "./contact-form";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contáctame para cotizaciones, proyectos o consultas. Respondo por Telegram o email.",
  alternates: {
    canonical: `${siteUrl}/contacto`,
  },
  openGraph: {
    title: "Contacto | SamDevGT",
    description: "Cuéntame tu proyecto. Respondo rápido.",
    url: `${siteUrl}/contacto`,
  },
};

export default function ContactoPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-24 pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 text-xs font-mono">
              CONTACTO
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              Hablemos de tu
              <br />
              <span className="text-muted-foreground">próximo proyecto</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Cuéntame qué necesitas. Analizaré tus requisitos y te mostraré cómo
              podría convertirse en una solución digital.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact form */}
            <div className="lg:col-span-2">
              <ContactForm />
            </div>

            {/* Contact info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Contacto directo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <a
                    href={siteConfig.telegram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border hover:border-primary/30 transition-colors group"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <MessageSquare className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">Telegram</div>
                      <div className="text-xs text-muted-foreground">
                        Respuesta rápida
                      </div>
                    </div>
                  </a>

                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border hover:border-primary/30 transition-colors group"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">Email</div>
                      <div className="text-xs text-muted-foreground">
                        {siteConfig.email}
                      </div>
                    </div>
                  </a>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Trabajo directamente con el cliente sin intermediarios.
                    Cada proyecto recibe atención personalizada y comunicación
                    constante durante todo el proceso de desarrollo.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
