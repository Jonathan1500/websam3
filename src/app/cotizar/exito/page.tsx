import Link from "next/link";
import { CheckCircle, ArrowRight, MessageCircle, Home } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/lib/config";

export default function QuoteSuccessPage() {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="mx-auto max-w-lg text-center">
        <div className="mb-8">
          <CheckCircle className="h-20 w-20 text-emerald-500 mx-auto mb-6" />
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            ¡Solicitud Enviada!
          </h1>
          <p className="text-muted-foreground text-lg">
            Hemos recibido los detalles de tu proyecto. Te contactaremos pronto.
          </p>
        </div>

        <Card className="text-left mb-8">
          <CardContent className="p-6">
            <h2 className="font-semibold text-lg mb-4">¿Qué sigue?</h2>
            <ol className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  1
                </span>
                <div>
                  <p className="font-medium text-sm">Revisaremos tu solicitud</p>
                  <p className="text-xs text-muted-foreground">
                    Analizaremos los requisitos de tu proyecto en las próximas
                    24-48 horas.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  2
                </span>
                <div>
                  <p className="font-medium text-sm">
                    Te enviaremos una propuesta
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Recibirás una cotización detallada con alcance, tiempos y
                    precios.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  3
                </span>
                <div>
                  <p className="font-medium text-sm">
                    Comenzamos tu proyecto
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Una vez aprobada la propuesta, iniciamos el desarrollo.
                  </p>
                </div>
              </li>
            </ol>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 h-10 px-5 py-2 rounded-lg text-sm font-medium border border-border bg-transparent hover:bg-secondary hover:text-secondary-foreground transition-all duration-200"
          >
            <Home className="h-4 w-4" />
            Volver al inicio
          </Link>
          <a
            href={siteConfig.telegram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-10 px-5 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all duration-200"
          >
            <MessageCircle className="h-4 w-4" />
            Contactar por Telegram
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </main>
  );
}
