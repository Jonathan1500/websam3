"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  ShoppingCart,
  Plug,
  Palette,
  Server,
  Code2,
  Layers,
  Webhook,
  Zap,
  Brain,
  Wrench,
  HelpCircle,
  Upload,
  X,
  FileText,
  ArrowLeft,
  ArrowRight,
  Send,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useQuoteForm, TOTAL_STEPS } from "@/hooks/use-quote-form";
import { DesignPicker } from "./design-picker";

const services = [
  { id: "wordpress", label: "WordPress", icon: Globe },
  { id: "woocommerce", label: "WooCommerce", icon: ShoppingCart },
  { id: "plugin", label: "Plugin", icon: Plug },
  { id: "tema", label: "Tema", icon: Palette },
  { id: "laravel", label: "Laravel", icon: Server },
  { id: "nextjs", label: "Next.js", icon: Code2 },
  { id: "fullstack", label: "Full Stack", icon: Layers },
  { id: "api", label: "API", icon: Webhook },
  { id: "automatizacion", label: "Automatización", icon: Zap },
  { id: "ia", label: "IA", icon: Brain },
  { id: "mantenimiento", label: "Mantenimiento", icon: Wrench },
  { id: "otro", label: "Otro", icon: HelpCircle },
];

const deadlineOptions = [
  "Lo antes posible",
  "1 mes",
  "2-3 meses",
  "3-6 meses",
  "6+ meses",
  "Flexible",
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 80 : -80,
    opacity: 0,
  }),
};

const ACCEPTED_TYPES = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export function QuoteWizard() {
  const {
    currentStep,
    formData,
    errors,
    isSubmitting,
    submitSuccess,
    submitError,
    quoteId,
    estimate,
    pdfToken,
    updateField,
    nextStep,
    prevStep,
    submitForm,
  } = useQuoteForm();

  const [direction, setDirection] = useState(1);

  const handleNext = useCallback(() => {
    setDirection(1);
    nextStep();
  }, [nextStep]);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    prevStep();
  }, [prevStep]);

  const handleSubmit = useCallback(async () => {
    await submitForm();
  }, [submitForm]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newFiles = acceptedFiles.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
      }));
      const combined = [...formData.files, ...newFiles].slice(0, 5);
      updateField("files", combined);
    },
    [formData.files, updateField]
  );

  const removeFile = useCallback(
    (index: number) => {
      updateField(
        "files",
        formData.files.filter((_, i) => i !== index)
      );
    },
    [formData.files, updateField]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      onDrop,
      accept: ACCEPTED_TYPES,
      maxSize: 10 * 1024 * 1024,
      maxFiles: 5,
    });

  if (submitSuccess) {
    const successParams = new URLSearchParams();
    if (quoteId) successParams.set("id", quoteId);
    if (estimate) {
      successParams.set("pmin", String(estimate.price_min));
      successParams.set("pmax", String(estimate.price_max));
      successParams.set("hmin", String(estimate.hours_min));
      successParams.set("hmax", String(estimate.hours_max));
    }
    if (formData.selectedDesign?.desktopUrl) {
      successParams.set("design", formData.selectedDesign.desktopUrl);
      if (formData.selectedDesign.label) {
        successParams.set("designLabel", formData.selectedDesign.label);
      }
    }
    if (formData.designId) {
      successParams.set("designId", formData.designId);
    }
    if (pdfToken) {
      successParams.set("token", pdfToken);
    }
    const successUrl = `/cotizar/exito?${successParams.toString()}`;

    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
          <CheckCircle className="h-20 w-20 text-emerald-500 mb-6" />
        </motion.div>
        <h2 className="text-3xl font-bold mb-3">¡Cotización Enviada!</h2>
        <p className="text-muted-foreground text-lg max-w-md">
          Hemos recibido tu solicitud. Te contactaremos pronto con una propuesta
          detallada.
        </p>

        {estimate && (
          <div className="mt-6 p-6 rounded-xl border border-border bg-secondary/30 max-w-sm w-full">
            <p className="text-sm text-muted-foreground mb-2">Estimación inicial</p>
            <p className="text-2xl font-bold text-primary">
              Q{estimate.price_min.toLocaleString()} - Q{estimate.price_max.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {estimate.hours_min} - {estimate.hours_max} horas estimadas
            </p>
          </div>
        )}

        <a
          href={successUrl}
          className="inline-flex items-center justify-center gap-2 h-10 px-5 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all duration-200 mt-8"
        >
          Ver detalles
        </a>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-muted-foreground">
            Paso {currentStep} de {TOTAL_STEPS}
          </span>
          <span className="text-sm font-medium text-muted-foreground">
            {Math.round((currentStep / TOTAL_STEPS) * 100)}%
          </span>
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <div key={i} className="flex items-center flex-1">
              <div
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors duration-300",
                  i + 1 <= currentStep ? "bg-primary" : "bg-border"
                )}
              />
              {i < TOTAL_STEPS - 1 && (
                <div
                  className={cn(
                    "w-1 h-1 rounded-full mx-0.5 shrink-0 transition-colors duration-300",
                    i + 1 < currentStep ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <span
              key={i}
              className={cn(
                "text-[10px] font-mono transition-colors",
                i + 1 === currentStep
                  ? "text-primary font-bold"
                  : i + 1 < currentStep
                    ? "text-primary/60"
                    : "text-muted-foreground/40"
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="relative min-h-[400px]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {currentStep === 1 && (
              <StepDescription
                value={formData.description}
                onChange={(v) => updateField("description", v)}
                error={errors.description}
              />
            )}
            {currentStep === 2 && (
              <StepFeatures
                value={formData.features}
                onChange={(v) => updateField("features", v)}
              />
            )}
            {currentStep === 3 && (
              <StepBrandColors
                brandColors={formData.brandColors}
                onChange={(v) => updateField("brandColors", v)}
                error={errors.brandColors}
              />
            )}
            {currentStep === 4 && (
              <StepDesign
                hasDesign={formData.hasDesign}
                details={formData.designDetails}
                onHasDesignChange={(v) => updateField("hasDesign", v)}
                onDetailsChange={(v) => updateField("designDetails", v)}
                error={errors.hasDesign}
                description={formData.description}
                features={formData.features}
                service={formData.service}
                designStyle={formData.designStyle}
                onStyleChange={(v) => updateField("designStyle", v)}
                selectedDesign={formData.selectedDesign}
                onSelectDesign={(v) => updateField("selectedDesign", v)}
                onSkipDesign={() => nextStep()}
                onDesignIdChange={(v) => updateField("designId", v)}
                brandColors={formData.brandColors}
              />
            )}
            {currentStep === 5 && (
              <StepHosting
                option={formData.hostingOption}
                details={formData.hostingDetails}
                onOptionChange={(v) => updateField("hostingOption", v)}
                onDetailsChange={(v) => updateField("hostingDetails", v)}
                error={errors.hostingOption}
              />
            )}
            {currentStep === 6 && (
              <StepDeadline
                selected={formData.deadline}
                onSelect={(v) => updateField("deadline", v)}
                error={errors.deadline}
              />
            )}
            {currentStep === 7 && (
              <StepBudget
                selected={formData.budget}
                onSelect={(v) => updateField("budget", v)}
              />
            )}
            {currentStep === 8 && (
              <StepContact
                name={formData.name}
                company={formData.company}
                email={formData.email}
                phone={formData.phone}
                telegram={formData.telegram}
                onNameChange={(v) => updateField("name", v)}
                onCompanyChange={(v) => updateField("company", v)}
                onEmailChange={(v) => updateField("email", v)}
                onPhoneChange={(v) => updateField("phone", v)}
                onTelegramChange={(v) => updateField("telegram", v)}
                errors={errors}
              />
            )}
            {currentStep === 9 && (
              <StepFiles
                files={formData.files}
                onDrop={onDrop}
                onRemove={removeFile}
                isDragActive={isDragActive}
                getRootProps={getRootProps}
                getInputProps={getInputProps}
                fileRejections={fileRejections}
              />
            )}
            {currentStep === 10 && (
              <StepService
                selected={formData.service}
                onSelect={(v) => updateField("service", v)}
                error={errors.service}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Submit Error */}
      {submitError && (
        <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {submitError}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-border">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={currentStep === 1 || isSubmitting}
        >
          <ArrowLeft className="h-4 w-4" />
          Anterior
        </Button>

        {currentStep < TOTAL_STEPS ? (
          <Button onClick={handleNext}>
            Siguiente
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Enviar solicitud
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

/* ─── Step 8: Tech Stack ─── */
function StepService({
  selected,
  onSelect,
  error,
}: {
  selected: string;
  onSelect: (v: string) => void;
  error?: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Stack tecnológico</h2>
      <p className="text-muted-foreground mb-6">
        Selecciona la tecnología o plataforma para tu proyecto.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {services.map((svc) => {
          const Icon = svc.icon;
          return (
            <button
              key={svc.id}
              type="button"
              onClick={() => onSelect(svc.id)}
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 hover:bg-secondary/50",
                selected === svc.id
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/30"
              )}
            >
              <Icon
                className={cn(
                  "h-6 w-6 transition-colors",
                  selected === svc.id ? "text-primary" : "text-muted-foreground"
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium",
                  selected === svc.id
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {svc.label}
              </span>
            </button>
          );
        })}
      </div>
      {error && (
        <p className="mt-3 text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ─── Step 1: Project Description ─── */
function StepDescription({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Describe tu proyecto</h2>
      <p className="text-muted-foreground mb-6">
        Cuéntanos sobre tu proyecto, sus objetivos y alcance.
      </p>
      <Textarea
        placeholder="Ejemplo: Necesito una tienda en línea con catálogo de productos, carrito de compras y pasarela de pagos..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        className={cn(error && "border-destructive")}
      />
      <div className="flex justify-between mt-2">
        {error ? (
          <p className="text-sm text-destructive flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5" />
            {error}
          </p>
        ) : (
          <span />
        )}
        <span className="text-xs text-muted-foreground">
          {value.length}/20 min
        </span>
      </div>
    </div>
  );
}

/* ─── Step 2: Features ─── */
function StepFeatures({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Funcionalidades requeridas</h2>
      <p className="text-muted-foreground mb-6">
        Lista las funcionalidades principales que necesitas.{" "}
        <Badge variant="secondary">Opcional</Badge>
      </p>
      <Textarea
        placeholder="Ejemplo: Login de usuarios, panel de administración, sistema de notificaciones, integración con pasarela de pago..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
      />
    </div>
  );
}

/* ─── Step 3: Brand Colors ─── */
function StepBrandColors({
  brandColors,
  onChange,
  error,
}: {
  brandColors: { primary: string; secondary: string; accent: string };
  onChange: (v: { primary: string; secondary: string; accent: string }) => void;
  error?: string;
}) {
  const colorFields = [
    { key: "primary" as const, label: "Color primario", desc: "Color principal de tu marca (botones, títulos, acentos principales)" },
    { key: "secondary" as const, label: "Color secundario", desc: "Color complementario (fondos, secciones alternas)" },
    { key: "accent" as const, label: "Color de acento", desc: "Color para destacar elementos clave (CTAs, notificaciones)" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Colores de marca</h2>
      <p className="text-muted-foreground mb-6">
        Selecciona los colores de tu marca. Estos serán la referencia para el
        diseño generado por IA y incluidos en tu cotización.
      </p>
      <div className="space-y-5">
        {colorFields.map(({ key, label, desc }) => (
          <div key={key} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-secondary/20">
            <div className="relative">
              <input
                type="color"
                value={brandColors[key]}
                onChange={(e) => onChange({ ...brandColors, [key]: e.target.value })}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div
                className="w-12 h-12 rounded-lg border-2 border-border shadow-sm cursor-pointer transition-transform hover:scale-105"
                style={{ backgroundColor: brandColors[key] }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{label}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
              <p className="text-xs font-mono text-muted-foreground mt-1">
                {brandColors[key].toUpperCase()}
              </p>
            </div>
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-3 text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
      <p className="text-xs text-muted-foreground mt-4 italic">
        Si no tienes colores definidos, usa los que te parezcan mejor. Podrás
        ajustarlos después.
      </p>
    </div>
  );
}

/* ─── Step 4: Design ─── */
function StepDesign({
  hasDesign,
  details,
  onHasDesignChange,
  onDetailsChange,
  error,
  description,
  features,
  service,
  designStyle,
  onStyleChange,
  selectedDesign,
  onSelectDesign,
  onSkipDesign,
  onDesignIdChange,
  brandColors,
}: {
  hasDesign: string;
  details: string;
  onHasDesignChange: (v: "yes" | "no" | "partial") => void;
  onDetailsChange: (v: string) => void;
  error?: string;
  description: string;
  features: string;
  service: string;
  designStyle: string;
  onStyleChange: (v: string) => void;
  selectedDesign: { id: string; label: string; desktopUrl: string; mobileUrl: string } | null;
  onSelectDesign: (v: { id: string; label: string; desktopUrl: string; mobileUrl: string }) => void;
  onSkipDesign: () => void;
  onDesignIdChange: (designId: string) => void;
  brandColors: { primary: string; secondary: string; accent: string };
}) {
  const options = [
    { value: "yes" as const, label: "Sí, tengo diseño" },
    { value: "no" as const, label: "No, necesito diseño" },
    { value: "partial" as const, label: "Parcial / Inspiración" },
  ];

  const showDesignPicker = hasDesign === "no" || hasDesign === "partial";

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Diseño</h2>
      <p className="text-muted-foreground mb-6">
        ¿Cuentas con diseño del proyecto?
      </p>
      <div className="space-y-3 mb-6">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all",
              hasDesign === opt.value
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/30"
            )}
          >
            <input
              type="radio"
              name="hasDesign"
              value={opt.value}
              checked={hasDesign === opt.value}
              onChange={() => onHasDesignChange(opt.value)}
              className="sr-only"
            />
            <div
              className={cn(
                "h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                hasDesign === opt.value
                  ? "border-primary"
                  : "border-muted-foreground/30"
              )}
            >
              {hasDesign === opt.value && (
                <div className="h-2.5 w-2.5 rounded-full bg-primary" />
              )}
            </div>
            <span className="text-sm font-medium">{opt.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="mb-4 text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}

      {hasDesign === "yes" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Textarea
            placeholder="Describe los detalles del diseño, comparte links de referencia, colores, estilo..."
            value={details}
            onChange={(e) => onDetailsChange(e.target.value)}
            rows={4}
          />
        </motion.div>
      )}

      {showDesignPicker && description.length >= 20 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4"
        >
          <DesignPicker
            description={description}
            features={features}
            service={service}
            designStyle={designStyle}
            onStyleChange={onStyleChange}
            selectedDesign={selectedDesign}
            onSelect={onSelectDesign}
            onSkip={onSkipDesign}
            onDesignIdChange={onDesignIdChange}
            brandColors={brandColors}
          />
        </motion.div>
      )}

      {showDesignPicker && description.length < 20 && (
        <div className="p-4 rounded-lg bg-secondary/30 border border-border text-sm text-muted-foreground">
          Completa la descripción del proyecto en el paso 1 para poder generar
          el diseño con IA.
        </div>
      )}
    </div>
  );
}

/* ─── Step 4: Domain/Hosting ─── */
function StepHosting({
  option,
  details,
  onOptionChange,
  onDetailsChange,
  error,
}: {
  option: string;
  details: string;
  onOptionChange: (v: "both" | "domain" | "hosting" | "none") => void;
  onDetailsChange: (v: string) => void;
  error?: string;
}) {
  const options = [
    { value: "both" as const, label: "Sí, tengo dominio y hosting" },
    { value: "domain" as const, label: "Solo tengo dominio" },
    { value: "hosting" as const, label: "Solo tengo hosting" },
    { value: "none" as const, label: "Necesito ambos" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Dominio y Hosting</h2>
      <p className="text-muted-foreground mb-6">
        ¿Cuentas con dominio y hosting para tu proyecto?
      </p>
      <div className="space-y-3 mb-6">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all",
              option === opt.value
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/30"
            )}
          >
            <input
              type="radio"
              name="hosting"
              value={opt.value}
              checked={option === opt.value}
              onChange={() => onOptionChange(opt.value)}
              className="sr-only"
            />
            <div
              className={cn(
                "h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                option === opt.value
                  ? "border-primary"
                  : "border-muted-foreground/30"
              )}
            >
              {option === opt.value && (
                <div className="h-2.5 w-2.5 rounded-full bg-primary" />
              )}
            </div>
            <span className="text-sm font-medium">{opt.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="mb-4 text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
      {option && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Textarea
            placeholder="Comparte detalles: nombre de dominio, proveedor de hosting, etc."
            value={details}
            onChange={(e) => onDetailsChange(e.target.value)}
            rows={3}
          />
        </motion.div>
      )}
    </div>
  );
}

/* ─── Step 5: Deadline ─── */
function StepDeadline({
  selected,
  onSelect,
  error,
}: {
  selected: string;
  onSelect: (v: string) => void;
  error?: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Plazo del proyecto</h2>
      <p className="text-muted-foreground mb-6">
        ¿Cuándo necesitas el proyecto listo?
      </p>
      <div className="space-y-3">
        {deadlineOptions.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={cn(
              "w-full text-left p-4 rounded-xl border-2 transition-all duration-200",
              selected === option
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-border hover:border-primary/30 hover:bg-secondary/50"
            )}
          >
            <span
              className={cn(
                "text-sm font-medium",
                selected === option ? "text-primary" : "text-foreground"
              )}
            >
              {option}
            </span>
          </button>
        ))}
      </div>
      {error && (
        <p className="mt-3 text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ─── Step 6: Budget ─── */
function StepBudget({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (v: string) => void;
}) {
  const budgetOptions = [
    "Menos de Q500",
    "Q500 - Q1,500",
    "Q1,500 - Q5,000",
    "Q5,000 - Q15,000",
    "Más de Q15,000",
    "No estoy seguro",
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Presupuesto estimado</h2>
      <p className="text-muted-foreground mb-6">
        ¿Cuál es el rango de presupuesto para tu proyecto? <Badge variant="secondary">Opcional</Badge>
      </p>
      <div className="space-y-3">
        {budgetOptions.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={cn(
              "w-full text-left p-4 rounded-xl border-2 transition-all duration-200",
              selected === option
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-border hover:border-primary/30 hover:bg-secondary/50"
            )}
          >
            <span
              className={cn(
                "text-sm font-medium",
                selected === option ? "text-primary" : "text-foreground"
              )}
            >
              {option}
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => onSelect("")}
          className={cn(
            "w-full text-left p-4 rounded-xl border-2 transition-all duration-200",
            !selected
              ? "border-primary bg-primary/5 shadow-sm"
              : "border-border hover:border-primary/30 hover:bg-secondary/50"
          )}
        >
          <span
            className={cn(
              "text-sm font-medium",
              !selected ? "text-primary" : "text-foreground"
            )}
          >
            Omitir
          </span>
        </button>
      </div>
    </div>
  );
}

/* ─── Step 7: Contact Info ─── */
function StepContact({
  name,
  company,
  email,
  phone,
  telegram,
  onNameChange,
  onCompanyChange,
  onEmailChange,
  onPhoneChange,
  onTelegramChange,
  errors,
}: {
  name: string;
  company: string;
  email: string;
  phone: string;
  telegram: string;
  onNameChange: (v: string) => void;
  onCompanyChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onTelegramChange: (v: string) => void;
  errors: Record<string, string>;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Información de contacto</h2>
      <p className="text-muted-foreground mb-6">
        ¿Cómo podemos contactarte?
      </p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Nombre completo <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="Tu nombre"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className={cn(errors.name && "border-destructive")}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-destructive">{errors.name}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Empresa{" "}
            <span className="text-muted-foreground text-xs">(opcional)</span>
          </label>
          <Input
            placeholder="Nombre de tu empresa"
            value={company}
            onChange={(e) => onCompanyChange(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Email <span className="text-destructive">*</span>
          </label>
          <Input
            type="email"
            placeholder="tu@email.com"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            className={cn(errors.email && "border-destructive")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">{errors.email}</p>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Teléfono{" "}
              <span className="text-muted-foreground text-xs">(opcional)</span>
            </label>
            <Input
              type="tel"
              placeholder="+1 234 567 890"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Telegram{" "}
              <span className="text-muted-foreground text-xs">(opcional)</span>
            </label>
            <Input
              placeholder="@usuario"
              value={telegram}
              onChange={(e) => onTelegramChange(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Step 7: Files ─── */
function StepFiles({
  files,
  onDrop,
  onRemove,
  isDragActive,
  getRootProps,
  getInputProps,
  fileRejections,
}: {
  files: { name: string; size: number; type: string }[];
  onDrop: (files: File[]) => void;
  onRemove: (index: number) => void;
  isDragActive: boolean;
  getRootProps: () => React.HTMLAttributes<HTMLDivElement>;
  getInputProps: () => React.InputHTMLAttributes<HTMLInputElement>;
  fileRejections: readonly { file: File; errors: readonly { message: string }[] }[];
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Archivos adjuntos</h2>
      <p className="text-muted-foreground mb-6">
        Sube archivos de referencia como diseños, documentos o wireframes.{" "}
        <Badge variant="secondary">Opcional</Badge>
      </p>

      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/30"
        )}
      >
        <input {...getInputProps()} />
        <Upload
          className={cn(
            "h-10 w-10 mx-auto mb-3 transition-colors",
            isDragActive ? "text-primary" : "text-muted-foreground"
          )}
        />
        {isDragActive ? (
          <p className="text-sm font-medium text-primary">
            Suelta los archivos aquí...
          </p>
        ) : (
          <div>
            <p className="text-sm font-medium mb-1">
              Arrastra archivos aquí o haz clic para seleccionar
            </p>
            <p className="text-xs text-muted-foreground">
              PDF, DOCX, XLSX, PNG, JPG, JPEG, WebP — Máx. 10MB por archivo,
              5 archivos
            </p>
          </div>
        )}
      </div>

      {fileRejections.length > 0 && (
        <div className="mt-3 space-y-1">
          {fileRejections.map(({ file, errors: errs }) => (
            <p key={file.name} className="text-xs text-destructive">
              {file.name}: {errs.map((e) => e.message).join(", ")}
            </p>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/30"
            >
              <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
