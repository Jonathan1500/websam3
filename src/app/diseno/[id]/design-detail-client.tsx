"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Share2,
  Link2,
  ExternalLink,
  Palette,
  Clock,
  X,
  ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/lib/config";

interface DesignDetailClientProps {
  designId: string;
  previewUrl: string | null;
  designUrl: string | null;
  colors: Record<string, string> | null;
  status: string;
  createdAt: string;
  stitchProjectId: string | null;
}

export function DesignDetailClient({
  designId,
  previewUrl,
  designUrl,
  colors,
  status,
  createdAt,
  stitchProjectId,
}: DesignDetailClientProps) {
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

  const publicUrl = `${siteConfig.url}/diseno/${designId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: no-op
    }
  };

  const handleWhatsApp = () => {
    const msg = `Hola, te comparto el diseño generado para mi proyecto:\n\n${publicUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("es-GT", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <Badge variant="outline" className="mb-3 text-xs font-mono">
          DISEÑO GENERADO
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Tu Diseño
        </h1>
        <p className="text-muted-foreground">
          Diseño generado para tu proyecto
        </p>
      </motion.div>

      {/* Preview */}
      {previewUrl && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="overflow-hidden cursor-pointer group" onClick={() => setZoomOpen(true)}>
            <div className="relative bg-white">
              <div className="absolute top-3 right-3 z-10 bg-background/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                <ZoomIn className="h-3 w-3" />
                Click para ampliar
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Diseño generado"
                className="w-full h-auto object-contain"
              />
            </div>
          </Card>
        </motion.div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {zoomOpen && previewUrl && (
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
              src={previewUrl}
              alt="Diseño generado - vista ampliada"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardContent className="p-6 space-y-4">
            {/* Colores */}
            {colors && (
              <div>
                <p className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Colores utilizados
                </p>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(colors).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full border border-border shadow-sm"
                        style={{ backgroundColor: value }}
                      />
                      <span className="text-xs font-mono text-muted-foreground">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fecha */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Generado el {formatDate(createdAt)}</span>
            </div>

            {/* Estado */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Estado:</span>
              <Badge
                variant={status === "completed" ? "default" : "secondary"}
              >
                {status === "completed" ? "Completado" : status}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Acciones */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleCopyLink}
          >
            <Link2 className="h-4 w-4 mr-2" />
            {copied ? "¡Enlace copiado!" : "Copiar enlace"}
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <a
              href={handleWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Compartir por WhatsApp
            </a>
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

        {stitchProjectId && (
          <Button asChild variant="outline" className="w-full">
            <a
              href={`https://stitch.withgoogle.com/projects/${stitchProjectId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Palette className="h-4 w-4 mr-2" />
              Abrir en Google Stitch
            </a>
          </Button>
        )}

        <Button asChild className="w-full">
          <a href="/cotizar">
            <ExternalLink className="h-4 w-4 mr-2" />
            Solicitar cotización
          </a>
        </Button>
      </motion.div>
    </div>
  );
}
