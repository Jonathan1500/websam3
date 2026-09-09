"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Monitor,
  Smartphone,
  RefreshCw,
  CheckCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DesignVariant {
  id: string;
  label: string;
  desktopUrl: string;
  mobileUrl: string;
}

interface DesignPickerProps {
  description: string;
  features: string;
  service: string;
  selectedDesign: DesignVariant | null;
  onSelect: (design: DesignVariant) => void;
  onSkip: () => void;
}

export function DesignPicker({
  description,
  features,
  service,
  selectedDesign,
  onSelect,
  onSkip,
}: DesignPickerProps) {
  const [designs, setDesigns] = useState<DesignVariant[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<
    Record<string, "desktop" | "mobile">
  >({});

  const MAX_ATTEMPTS = 3;
  const ATTEMPT_TIMEOUT_MS = 70_000;

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // Error que NO debe reintentarse (problema con los datos enviados).
  class NonRetryableError extends Error {}

  const tryGenerateOnce = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);

    try {
      const response = await fetch("/api/stitch/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, features, service }),
        signal: controller.signal,
      });

      if (response.status === 400) {
        throw new NonRetryableError(
          "La descripción de tu proyecto es muy corta. Cuéntanos un poco más (al menos 10 caracteres) e inténtalo de nuevo."
        );
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        throw new Error("unavailable");
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "unavailable");
      }

      return (result.designs || []) as DesignVariant[];
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const generateDesigns = async () => {
    setIsGenerating(true);
    setError(null);
    setAttempt(1);

    for (let i = 1; i <= MAX_ATTEMPTS; i++) {
      setAttempt(i);
      try {
        const designs = await tryGenerateOnce();
        setDesigns(designs);
        setIsGenerating(false);
        return;
      } catch (err) {
        const isLast = i === MAX_ATTEMPTS;

        if (err instanceof NonRetryableError) {
          setError(err.message);
          break;
        }

        if (!isLast) {
          // Reintento automático con pequeña pausa (el 2.º intento suele
          // responder más rápido porque el servicio ya está "caliente").
          await wait(i === 1 ? 2000 : 4000);
          continue;
        }

        // Se agotaron los intentos: mensaje simple, sin tecnicismos.
        if (err instanceof DOMException && err.name === "AbortError") {
          setError(
            "La inteligencia artificial está tardando más de lo normal. Espera unos minutos y pulsa Reintentar, o continúa con “Omitir” y definimos el diseño después contigo."
          );
        } else if (err instanceof TypeError) {
          setError(
            "Parece que no tienes conexión a internet en este momento. Revísala y pulsa Reintentar."
          );
        } else {
          setError(
            "No pudimos generar el diseño ahora mismo porque el servicio de inteligencia artificial está ocupado. Espera unos minutos y pulsa Reintentar, o continúa con “Omitir” y lo vemos después contigo."
          );
        }
      }
    }

    setIsGenerating(false);
  };

  const toggleDevice = (designId: string) => {
    setPreviewDevice((prev) => ({
      ...prev,
      [designId]: prev[designId] === "mobile" ? "desktop" : "mobile",
    }));
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Diseño</h2>
      <p className="text-muted-foreground mb-6">
        ¿Cuentas con diseño del proyecto?
      </p>

      {designs.length === 0 && !isGenerating && (
        <div className="space-y-4">
          <div className="p-6 rounded-xl border-2 border-dashed border-border bg-secondary/20 text-center">
            <Sparkles className="h-10 w-10 mx-auto mb-3 text-primary/60" />
            <p className="text-sm text-muted-foreground mb-4">
              ¿No tienes diseño? Nuestra IA puede generar 1 diseño profesional
              de la home basado en la descripción de tu proyecto.
            </p>
            <Button
              onClick={generateDesigns}
              variant="outline"
              disabled={isGenerating}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generar diseño con IA
            </Button>
          </div>

          <Button onClick={onSkip} variant="ghost" className="w-full">
            Omitir — diseñaré yo después
          </Button>
        </div>
      )}

      {isGenerating && (
        <div className="py-12 text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="h-12 w-12 mx-auto text-primary" />
          </motion.div>
          <p className="text-lg font-medium mt-4">
            {attempt > 1 ? `Reintentando... (intento ${attempt} de ${MAX_ATTEMPTS})` : "Generando diseño..."}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {attempt > 1
              ? "El primer intento tardó demasiado, estamos intentando de nuevo."
              : "La IA está creando el diseño de tu home. Esto puede tomar hasta 1 minuto."}
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 mb-4">
          <p className="text-sm text-destructive">{error}</p>
          <Button
            onClick={generateDesigns}
            variant="outline"
            size="sm"
            className="mt-2"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Reintentar
          </Button>
        </div>
      )}

      <AnimatePresence>
        {designs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4">
              {designs.map((design) => {
                const isMobile = previewDevice[design.id] === "mobile";
                const isSelected = selectedDesign?.id === design.id;

                return (
                  <motion.div
                    key={design.id}
                    layout
                    className={cn(
                      "rounded-xl border-2 overflow-hidden transition-all",
                      isSelected
                        ? "border-primary shadow-lg ring-2 ring-primary/20"
                        : "border-border hover:border-primary/30"
                    )}
                  >
                    <div className="p-3 bg-secondary/30 flex items-center justify-between">
                      <span className="text-sm font-medium">{design.label}</span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleDevice(design.id)}
                          className="h-7 px-2"
                        >
                          {isMobile ? (
                            <Smartphone className="h-3.5 w-3.5 mr-1" />
                          ) : (
                            <Monitor className="h-3.5 w-3.5 mr-1" />
                          )}
                          {isMobile ? "Móvil" : "Desktop"}
                        </Button>
                        <Button
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          onClick={() => onSelect(design)}
                          className="h-7"
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle className="h-3.5 w-3.5 mr-1" />
                              Seleccionado
                            </>
                          ) : (
                            "Seleccionar"
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="relative bg-white aspect-video">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={isMobile ? design.mobileUrl : design.desktopUrl}
                        alt={design.label}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={generateDesigns}
                variant="outline"
                className="flex-1"
                disabled={isGenerating}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Regenerar diseño
              </Button>
              <Button onClick={onSkip} variant="ghost" className="flex-1">
                Omitir
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
