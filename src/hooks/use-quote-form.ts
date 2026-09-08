"use client";

import { useState, useCallback } from "react";
import { z } from "zod";

const serviceSchema = z.object({
  service: z.string().min(1, "Selecciona un servicio"),
});

const descriptionSchema = z.object({
  description: z
    .string()
    .min(20, "La descripción debe tener al menos 20 caracteres"),
});

const featuresSchema = z.object({
  features: z.string().optional(),
});

const designSchema = z.object({
  hasDesign: z.enum(["yes", "no", "partial"], {
    error: "Selecciona una opción",
  }),
  designDetails: z.string().optional(),
});

const hostingSchema = z.object({
  hostingOption: z.enum(["both", "domain", "hosting", "none"], {
    error: "Selecciona una opción",
  }),
  hostingDetails: z.string().optional(),
});

const budgetSchema = z.object({
  budget: z.string().min(1, "Selecciona un rango de presupuesto"),
});

const deadlineSchema = z.object({
  deadline: z.string().min(1, "Selecciona un plazo"),
});

const contactSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  company: z.string().optional(),
  email: z.string().email("Email inválido"),
  phone: z.string().optional(),
  telegram: z.string().optional(),
});

const filesSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
      })
    )
    .max(5, "Máximo 5 archivos"),
});

export type QuoteFormData = {
  service: string;
  description: string;
  features: string;
  hasDesign: "yes" | "no" | "partial" | "";
  designDetails: string;
  hostingOption: "both" | "domain" | "hosting" | "none" | "";
  hostingDetails: string;
  budget: string;
  deadline: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  telegram: string;
  files: { name: string; size: number; type: string }[];
};

const initialFormData: QuoteFormData = {
  service: "",
  description: "",
  features: "",
  hasDesign: "",
  designDetails: "",
  hostingOption: "",
  hostingDetails: "",
  budget: "",
  deadline: "",
  name: "",
  company: "",
  email: "",
  phone: "",
  telegram: "",
  files: [],
};

const schemas = [
  serviceSchema,
  descriptionSchema,
  featuresSchema,
  designSchema,
  hostingSchema,
  budgetSchema,
  deadlineSchema,
  contactSchema,
  filesSchema,
];

export const TOTAL_STEPS = 9;

export function useQuoteForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<QuoteFormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const updateField = useCallback(
    <K extends keyof QuoteFormData>(field: K, value: QuoteFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    []
  );

  const validateStep = useCallback(
    (step: number): boolean => {
      const schema = schemas[step - 1];
      if (!schema) return true;

      const result = schema.safeParse(formData);
      if (result.success) {
        setErrors({});
        return true;
      }

      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join(".");
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return false;
    },
    [formData]
  );

  const nextStep = useCallback(() => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
      setErrors({});
    }
  }, [currentStep, validateStep]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    setErrors({});
  }, []);

  const goToStep = useCallback(
    (step: number) => {
      if (step >= 1 && step <= TOTAL_STEPS) {
        setCurrentStep(step);
        setErrors({});
      }
    },
    []
  );

  const submitForm = useCallback(async (): Promise<boolean> => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = {
        service: formData.service,
        description: formData.description,
        features: formData.features || null,
        hasDesign: formData.hasDesign,
        designDetails: formData.designDetails || null,
        hostingOption: formData.hostingOption,
        hostingDetails: formData.hostingDetails || null,
        budget: formData.budget,
        deadline: formData.deadline,
        contact: {
          name: formData.name,
          company: formData.company || null,
          email: formData.email,
          phone: formData.phone || null,
          telegram: formData.telegram || null,
        },
        files: formData.files.map((f) => ({
          name: f.name,
          size: f.size,
          type: f.type,
        })),
      };

      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Error al enviar la cotización");
      }

      setSubmitSuccess(true);
      return true;
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Error inesperado"
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [formData]);

  return {
    currentStep,
    formData,
    errors,
    isSubmitting,
    submitSuccess,
    submitError,
    updateField,
    nextStep,
    prevStep,
    goToStep,
    submitForm,
  };
}
