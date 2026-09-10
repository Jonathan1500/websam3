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
import { Badge } from "@/components/ui/badge";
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
  designStyle: string;
  onStyleChange: (v: string) => void;
  selectedDesign: DesignVariant | null;
  onSelect: (design: DesignVariant) => void;
  onSkip: () => void;
  onDesignIdChange: (designId: string) => void;
  brandColors: { primary: string; secondary: string; accent: string };
}

export const STYLE_PRESETS = [
  {
    id: "moderno",
    label: "Moderno Oscuro",
    desc: "Fondo oscuro, acentos violeta y cian",
  },
  {
    id: "corporativo",
    label: "Claro Corporativo",
    desc: "Fondo blanco, azul serio y profesional",
  },
  {
    id: "vibrante",
    label: "Creativo Vibrante",
    desc: "Colores intensos y enérgicos",
  },
] as const;

export function DesignPicker({
  description,
  features,
  service,
  designStyle,
  onStyleChange,
  selectedDesign,
  onSelect,
  onSkip,
  onDesignIdChange,
  brandColors,
}: DesignPickerProps) {
  const [designs, setDesigns] = useState<DesignVariant[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [phase, setPhase] = useState<"idle" | "starting" | "generating" | "waiting">("idle");
  const [error, setError] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<
    Record<string, "desktop" | "mobile">
  >({});
  // Proyecto del intento actual: se reutiliza al reintentar para poder
  // recuperar el diseño aunque una llamada anterior se haya cortado.
  const [job, setJob] = useState<{ projectId: string; knownIds: string[]; jobToken: string } | null>(null);
  // Límite anti-abuso y de cuota: 1 generación + 1 regeneración por cotización.
  const [runsUsed, setRunsUsed] = useState(0);
  const MAX_RUNS = 2;
  const limitReached = runsUsed >= MAX_RUNS;

  // Timeout del cliente: 55s (un poco menos que el server de 60s)
  const GENERATE_TIMEOUT_MS = 55_000;
  const POLL_INTERVAL_MS = 7_000;
  const POLL_MAX_WAIT_MS = 5 * 60_000; // 5 minutos max de polling (Stitch puede tardar)
  const POLL_FETCH_TIMEOUT_MS = 30_000; // cada sondeo puede tardar hasta 30s (reintentos de getImage)

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // Error que NO debe reintentarse (problema con los datos enviados).
  class NonRetryableError extends Error {}

  const fetchJson = async (url: string, init?: RequestInit, timeoutMs = 30_000) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        const err = new Error(`HTTP ${response.status} from ${url}`) as Error & { status?: number };
        err.status = response.status;
        throw err;
      }
      const data = await response.json();
      if (!response.ok) {
        const err = new Error(data.error || `HTTP ${response.status}`) as Error & { status?: number };
        err.status = response.status;
        throw err;
      }
      return data;
    } catch (raw) {
      // Preserve AbortError as-is (timeout del lado del cliente)
      if (raw instanceof DOMException && raw.name === "AbortError") throw raw;
      // Si ya tiene status, relanzar tal cual
      if (raw instanceof Error && (raw as Error & { status?: number }).status !== undefined) throw raw;
      // Network error o abort -> envolver con status undefined
      const err = new Error(raw instanceof Error ? raw.message : String(raw)) as Error & { status?: number };
      err.status = undefined;
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  // Lanza la generación en Stitch (bloqueante, hasta ~50s).
  // Si responde con designs, listo. Si falla con timeout/500/504,
  // el cliente puede intentar recuperar vía polling.
  const tryGenerateOnce = async (projectId: string, jobToken: string) => {
    const data = await fetchJson(
      "/api/stitch/generate",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, features, service, projectId, jobToken, style: designStyle || undefined, brandColors }),
      },
      GENERATE_TIMEOUT_MS
    );
    return { designs: (data.designs || []) as DesignVariant[], designId: data.designId as string | undefined };
  };

  // Pregunta si ya hay diseños nuevos listos en el proyecto.
  // Timeout de 30s: el server reintenta getImage con backoff (~15s), dejamos margen.
  const pollLatest = async (projectId: string, knownIds: string[], jobToken: string) => {
    const params = new URLSearchParams({
      projectId,
      knownIds: knownIds.join(","),
      jobToken,
    });
    const data = await fetchJson(`/api/stitch/latest?${params.toString()}`, undefined, POLL_FETCH_TIMEOUT_MS);
    return { designs: (data.designs || []) as DesignVariant[], designId: data.designId as string | undefined };
  };

  const runJob = async (projectId: string, knownIds: string[], jobToken: string) => {
    // 1. Intentar generación directa (si responde a tiempo, listo).
    setPhase("generating");
    try {
      const direct = await tryGenerateOnce(projectId, jobToken);
      if (direct.designs.length > 0) {
        setDesigns(direct.designs);
        if (direct.designId) onDesignIdChange(direct.designId);
        setIsGenerating(false);
        setPhase("idle");
        return;
      }
    } catch (err) {
      const status = (err as { status?: number })?.status;
      // 400 = datos inválidos, no reintentar
      if (status === 400) {
        throw new NonRetryableError(
          "La descripción de tu proyecto es muy corta. Cuéntanos un poco más (al menos 10 caracteres) e inténtalo de nuevo."
        );
      }
      // 401/403/404 = problema de configuración, no reintentar
      if (status === 401 || status === 403 || status === 404) {
        throw new NonRetryableError(
          "Error de configuración del servicio de diseño. Contacta al administrador."
        );
      }
      // 429 = rate limit
      if (status === 429) {
        throw new NonRetryableError(
          "Límite de generaciones alcanzado. Espera unos minutos e intenta de nuevo."
        );
      }
      // Cualquier otro caso (timeout, 500, 502, 504, network error):
      // Stitch puede haber seguido trabajando, pasamos a recoger el resultado.
      console.log("[DesignPicker] generate failed, falling back to polling:", err);
    }

    // 2. Sondear hasta que el diseño esté listo.
    setPhase("waiting");
    const deadline = Date.now() + POLL_MAX_WAIT_MS;
    let pollCount = 0;
    while (Date.now() < deadline) {
      await wait(POLL_INTERVAL_MS);
      pollCount++;
      try {
        const found = await pollLatest(projectId, knownIds, jobToken);
        console.log(`[DesignPicker] poll #${pollCount}: ${found.designs.length} designs found`);
        if (found.designs.length > 0) {
          setDesigns(found.designs);
          if (found.designId) onDesignIdChange(found.designId);
          setIsGenerating(false);
          setPhase("idle");
          return;
        }
      } catch (pollErr) {
        console.log(`[DesignPicker] poll #${pollCount} error:`, pollErr);
        // Fallo puntual del sondeo: seguir intentando hasta el límite.
      }
    }

    throw new Error("timeout");
  };

  const generateDesigns = async () => {
    if (isGenerating) return;
    if (limitReached) {
      setError(
        "Ya usaste tus 2 generaciones de esta cotización. Quédate con el diseño actual como referencia u omite este paso y definimos el diseño final contigo."
      );
      return;
    }

    setIsGenerating(true);
    setError(null);
    setPhase("starting");
    setDesigns([]);

    try {
      // Reutilizar el proyecto anterior al reintentar: permite recuperar un
      // diseño que Stitch ya haya terminado.
      let projectId = job?.projectId;
      let knownIds = job?.knownIds ?? [];
      let jobToken = job?.jobToken;

      if (!projectId || !jobToken) {
        jobToken = crypto.randomUUID();
        const started = await fetchJson("/api/stitch/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobToken,
            service,
          }),
        });
        projectId = started.projectId as string;
        knownIds = (started.knownScreenIds || []) as string[];
        setJob({ projectId, knownIds, jobToken });
      }

      // Cuenta como generación usada solo si se lanzó de verdad.
      setRunsUsed((n) => n + 1);

      await runJob(projectId, knownIds, jobToken);
    } catch (err) {
      if (err instanceof NonRetryableError) {
        setError(err.message);
      } else if (err instanceof TypeError) {
        setError(
          "Parece que no tienes conexión a internet en este momento. Revísala y pulsa Reintentar."
        );
      } else {
        setError(
          "No pudimos terminar el diseño ahora mismo porque el servicio de inteligencia artificial está tardando demasiado. Espera unos minutos y pulsa Reintentar —si el diseño ya quedó listo, te lo mostraremos—, o continúa con “Omitir” y lo vemos después contigo."
        );
      }
    } finally {
      setIsGenerating(false);
      setPhase("idle");
    }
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

      {/* Galería de estilos base: instantánea, sin IA. Si luego generas con
          IA, el estilo elegido guía el resultado. */}
      <div className="mb-6">
        <p className="text-sm font-medium mb-1">
          Elige un estilo base <span className="text-muted-foreground font-normal">(opcional)</span>
        </p>
        <div className="grid grid-cols-3 gap-2">
          {STYLE_PRESETS.map((preset) => {
            const selected = designStyle === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isGenerating}
                onClick={() => onStyleChange(selected ? "" : preset.id)}
                className={cn(
                  "rounded-xl border-2 overflow-hidden text-left transition-all",
                  selected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/30"
                )}
              >
                {preset.id === "moderno" && (
                  <div className="bg-neutral-950 p-2 space-y-1.5">
                    <div className="flex gap-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-neutral-700" />
                      <div className="h-1.5 w-1.5 rounded-full bg-neutral-700" />
                      <div className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                    </div>
                    <div className="h-2 w-3/4 rounded bg-gradient-to-r from-violet-500 to-cyan-400" />
                    <div className="h-1.5 w-full rounded bg-neutral-800" />
                    <div className="h-1.5 w-2/3 rounded bg-neutral-800" />
                    <div className="flex gap-1 pt-0.5">
                      <div className="h-3 flex-1 rounded bg-neutral-900 border border-neutral-800" />
                      <div className="h-3 flex-1 rounded bg-neutral-900 border border-neutral-800" />
                    </div>
                  </div>
                )}
                {preset.id === "corporativo" && (
                  <div className="bg-white p-2 space-y-1.5">
                    <div className="flex gap-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-800" />
                    </div>
                    <div className="h-2 w-3/4 rounded bg-blue-900" />
                    <div className="h-1.5 w-full rounded bg-slate-200" />
                    <div className="h-1.5 w-2/3 rounded bg-slate-200" />
                    <div className="flex gap-1 pt-0.5">
                      <div className="h-3 flex-1 rounded border border-slate-200" />
                      <div className="h-3 flex-1 rounded border border-slate-200" />
                    </div>
                  </div>
                )}
                {preset.id === "vibrante" && (
                  <div className="bg-gradient-to-br from-orange-500 via-rose-500 to-fuchsia-600 p-2 space-y-1.5">
                    <div className="flex gap-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-white/70" />
                      <div className="h-1.5 w-1.5 rounded-full bg-white/70" />
                      <div className="h-1.5 w-1.5 rounded-full bg-yellow-300" />
                    </div>
                    <div className="h-2 w-3/4 rounded bg-white" />
                    <div className="h-1.5 w-full rounded bg-white/60" />
                    <div className="h-1.5 w-2/3 rounded bg-white/60" />
                    <div className="flex gap-1 pt-0.5">
                      <div className="h-3 flex-1 rounded bg-white/25" />
                      <div className="h-3 flex-1 rounded bg-yellow-300" />
                    </div>
                  </div>
                )}
                <div className="p-2">
                  <p className={cn("text-xs font-medium", selected ? "text-primary" : "text-foreground")}>
                    {preset.label}
                  </p>
                  <p className="text-[10px] text-muted-foreground leading-tight">
                    {preset.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {designs.length === 0 && !isGenerating && (
        <div className="space-y-4">
          <div className="p-6 rounded-xl border-2 border-dashed border-border bg-secondary/20 text-center">
            <Sparkles className="h-10 w-10 mx-auto mb-3 text-primary/60" />
            <p className="text-sm text-muted-foreground mb-4">
              ¿No tienes diseño? Nuestra IA puede generar 1 borrador de
              inspiración para la home, basado en la descripción de tu proyecto.
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Es solo una referencia visual: el diseño final lo definimos
              contigo. Tienes hasta 2 generaciones por cotización.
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
            {phase === "waiting"
              ? "El diseño se está terminando..."
              : "Generando diseño..."}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {phase === "waiting"
              ? "La IA sigue trabajando. Revisamos cada pocos segundos si ya está listo, no cierres esta ventana."
              : "La IA está creando el diseño de tu home. Esto puede tomar un par de minutos."}
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 mb-4">
          <p className="text-sm text-destructive">{error}</p>
          {!limitReached && (
            <Button
              onClick={generateDesigns}
              variant="outline"
              size="sm"
              className="mt-2"
              disabled={isGenerating}
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              Reintentar
            </Button>
          )}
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
                      <span className="text-sm font-medium flex items-center gap-2">
                        {design.label}
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          Borrador IA
                        </Badge>
                      </span>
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
                        loading="lazy"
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
                disabled={isGenerating || limitReached}
                title={
                  limitReached
                    ? "Ya usaste tus 2 generaciones"
                    : runsUsed === 0
                      ? "Te quedan 2 generaciones"
                      : "Te queda 1 generación"
                }
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Regenerar diseño ({runsUsed}/{MAX_RUNS})
              </Button>
              <Button onClick={onSkip} variant="ghost" className="flex-1">
                Omitir
              </Button>
            </div>
            {limitReached && (
              <p className="text-xs text-muted-foreground text-center">
                Llegaste al límite de 2 generaciones por cotización. Continúa
                con el diseño actual como referencia u omite este paso.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
