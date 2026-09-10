"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  ArrowRight,
  MessageCircle,
  Home,
  Download,
  Send,
  Clock,
  DollarSign,
  Palette,
  Share2,
  Link2,
  ExternalLink,
  X,
  ZoomIn,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { siteConfig } from "@/lib/config";

function QuoteSuccessContent() {
  const searchParams = useSearchParams();
  const quoteId = searchParams.get("id");
  const priceMin = searchParams.get("pmin");
  const priceMax = searchParams.get("pmax");
  const hoursMin = searchParams.get("hmin");
  const hoursMax = searchParams.get("hmax");
  const designUrl = searchParams.get("design");
  const designLabel = searchParams.get("designLabel") || "Diseño de referencia";
  const designId = searchParams.get("designId");
  const pdfToken = searchParams.get("token");

  const hasEstimate = priceMin && priceMax;
  const [copied, setCopied] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    if (zoomOpen) {
      document.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [zoomOpen]);

  const publicDesignUrl = designId
    ? `${siteConfig.url}/diseno/${designId}`
    : null;

  const handleCopyLink = async () => {
    if (!publicDesignUrl) return;
    try {
      await navigator.clipboard.writeText(publicDesignUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: no-op
    }
  };

  const handleWhatsApp = () => {
    if (!publicDesignUrl) return;
    const msg = `Hola, te comparto el diseño generado para mi proyecto:\n\n${publicDesignUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <div className="mx-auto max-w-lg text-center">
        <div className="mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <CheckCircle className="h-20 w-20 text-emerald-500 mx-auto mb-6" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            ¡Solicitud Enviada!
          </h1>
          <p className="text-muted-foreground text-lg">
            Hemos recibido los detalles de tu proyecto.
          </p>
          {quoteId && (
            <p className="text-sm text-muted-foreground mt-2">
              Cotización #
              <span className="font-mono font-medium">
                {quoteId.slice(0, 8).toUpperCase()}
              </span>
            </p>
          )}
        </div>

        {/* Estimación */}
        {hasEstimate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="mb-8 border-primary/20 bg-primary/5">
              <CardContent className="p-6">
                <Badge variant="outline" className="mb-4 text-xs font-mono">
                  ESTIMACION PRELIMINAR
                </Badge>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-4 rounded-xl bg-background/50">
                    <DollarSign className="h-5 w-5 text-muted-foreground mx-auto mb-2" />
                    <p className="text-2xl font-bold text-primary">
                      Q{Number(priceMin).toLocaleString()} - Q{Number(priceMax).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Rango de precio
                    </p>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-background/50">
                    <Clock className="h-5 w-5 text-muted-foreground mx-auto mb-2" />
                    <p className="text-2xl font-bold text-primary">
                      {hoursMin} - {hoursMax}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Horas estimadas
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground text-center italic">
                  Esta es una estimación preliminar. La cotización final requiere
                  revisión de requisitos completos.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Diseño IA generado */}
        {designUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="mb-8 border-primary/20 bg-primary/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Palette className="h-4 w-4 text-primary" />
                  <Badge variant="outline" className="text-xs font-mono">
                    BORRADOR IA
                  </Badge>
                </div>
                <p className="text-sm font-medium mb-3">{designLabel}</p>
                <div className="rounded-lg overflow-hidden border border-border bg-background cursor-pointer group relative" onClick={() => setZoomOpen(true)}>
                  <div className="absolute top-2 right-2 z-10 bg-background/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    <ZoomIn className="h-3 w-3" />
                    Click para ampliar
                  </div>
                  <img
                    src={designUrl}
                    alt={designLabel}
                    className="w-full h-auto object-cover"
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center mt-3 italic">
                  Este es un borrador de inspiración generado por IA. El diseño
                  final se adaptará a tus necesidades específicas.
                </p>

                {/* Botones de acción del diseño */}
                {publicDesignUrl && (
                  <div className="flex flex-col gap-2 mt-4">
                    <Button asChild variant="default" className="w-full">
                      <Link href={`/diseno/${designId}`}>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Ver diseño completo
                      </Link>
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        asChild
                        variant="outline"
                        className="flex-1"
                      >
                        <a
                          href={handleWhatsApp() || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Share2 className="h-4 w-4 mr-2" />
                          Compartir
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={handleCopyLink}
                      >
                        <Link2 className="h-4 w-4 mr-2" />
                        {copied ? "¡Enlace copiado!" : "Copiar enlace"}
                      </Button>
                    </div>
                    {designUrl && (
                      <Button asChild variant="outline" className="w-full">
                        <a
                          href={designUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Descargar diseño
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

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

        <div className="flex flex-col gap-3 justify-center">
          {quoteId && (
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild variant="outline" className="flex-1">
                <a
                  href={`/api/quote/pdf?id=${encodeURIComponent(quoteId)}${pdfToken ? `&token=${encodeURIComponent(pdfToken)}` : ""}${hasEstimate ? `&pmin=${priceMin}&pmax=${priceMax}&hmin=${hoursMin}&hmax=${hoursMax}` : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="h-4 w-4" />
                  Descargar Cotización PDF
                </a>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <a
                  href={`https://t.me/${siteConfig.telegram.botUsername}?text=${encodeURIComponent(`Hola! Quiero la cotización #${quoteId.slice(0, 8).toUpperCase()}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send className="h-4 w-4" />
                  Enviar por Telegram
                </a>
              </Button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="h-4 w-4" />
                Volver al inicio
              </Link>
            </Button>
            <Button asChild>
              <a
                href={siteConfig.telegram.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                Contactar por Telegram
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {zoomOpen && designUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={() => setZoomOpen(false)}
          >
            <button
              onClick={() => setZoomOpen(false)}
              className="absolute top-4 right-4 z-50 text-white/80 hover:text-white transition-colors bg-white/10 rounded-full p-2"
            >
              <X className="h-6 w-6" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={designUrl}
              alt="Diseño generado - vista ampliada"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function QuoteSuccessPage() {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <main className="min-h-screen pt-24 pb-16 px-4">
            <div className="mx-auto max-w-lg text-center">
              <div className="animate-pulse">
                <div className="h-20 w-20 bg-emerald-500/20 rounded-full mx-auto mb-6" />
                <div className="h-8 bg-muted rounded w-48 mx-auto mb-3" />
                <div className="h-5 bg-muted rounded w-64 mx-auto" />
              </div>
            </div>
          </main>
        }
      >
        <QuoteSuccessContent />
      </Suspense>
      <Footer />
    </>
  );
}
