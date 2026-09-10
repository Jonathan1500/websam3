"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { Save, Settings, Globe, Palette, Key, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

/**
 * Los valores de API keys JAMÁS llegan al navegador: el backend solo informa
 * si están configuradas (api_key_*_set). Para cambiar una key se escribe una
 * nueva; el campo no se pre-llena con el valor real.
 */

interface SiteSettings {
  site_name: string;
  site_description: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  telegram_bot_username: string;
  branding_tagline: string;
  branding_badge: string;
  base_hourly_rate: number;
  bot_welcome_message: string;
  bot_fallback_message: string;
}

interface KeyFlags {
  api_key_openai_set: boolean;
  api_key_supabase_set: boolean;
}

const defaults: SiteSettings = {
  site_name: "",
  site_description: "",
  contact_email: "",
  contact_phone: "",
  contact_address: "",
  telegram_bot_username: "",
  branding_tagline: "",
  branding_badge: "",
  base_hourly_rate: 75,
  bot_welcome_message: "",
  bot_fallback_message: "",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaults);
  const [keyFlags, setKeyFlags] = useState<KeyFlags>({
    api_key_openai_set: false,
    api_key_supabase_set: false,
  });
  const [newOpenAIKey, setNewOpenAIKey] = useState("");
  const [newSupabaseKey, setNewSupabaseKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings({ ...defaults, ...data.settings });
        setKeyFlags({
          api_key_openai_set: Boolean(data.settings.api_key_openai_set),
          api_key_supabase_set: Boolean(data.settings.api_key_supabase_set),
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function saveSettings() {
    setSaving(true);
    setSaved(false);
    setSaveError(null);

    try {
      const payload: Record<string, unknown> = {
        site_name: settings.site_name,
        site_description: settings.site_description,
        contact_email: settings.contact_email,
        contact_phone: settings.contact_phone,
        contact_address: settings.contact_address,
        telegram_bot_username: settings.telegram_bot_username,
        branding_tagline: settings.branding_tagline,
        branding_badge: settings.branding_badge,
        base_hourly_rate: Number(settings.base_hourly_rate) || 0,
        bot_welcome_message: settings.bot_welcome_message,
        bot_fallback_message: settings.bot_fallback_message,
      };

      // Solo enviar keys si el usuario escribió una nueva
      if (newOpenAIKey.trim()) payload.api_key_openai = newOpenAIKey.trim();
      if (newSupabaseKey.trim()) payload.api_key_supabase = newSupabaseKey.trim();

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Error al guardar");
      }

      setNewOpenAIKey("");
      setNewSupabaseKey("");
      await fetchSettings(); // refrescar flags
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Configuración</h1>
          <p className="text-muted-foreground">Cargando configuración...</p>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-card p-6 animate-pulse"
            >
              <div className="h-6 w-32 bg-muted rounded mb-4" />
              <div className="space-y-3">
                <div className="h-10 w-full bg-muted rounded" />
                <div className="h-10 w-full bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Configuración</h1>
          <p className="text-muted-foreground">
            Configura tu sitio y las opciones de la aplicación.
          </p>
        </div>
        <Button onClick={saveSettings} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Guardando..." : saved ? "¡Guardado!" : "Guardar cambios"}
        </Button>
      </div>

      {saveError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Contact Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Información de Contacto</CardTitle>
            </div>
            <CardDescription>Datos de contacto públicos del sitio.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Nombre del Sitio</label>
              <Input
                value={settings.site_name}
                onChange={(e) =>
                  setSettings({ ...settings, site_name: e.target.value })
                }
                placeholder="Your Brand"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Descripción</label>
              <Textarea
                value={settings.site_description}
                onChange={(e) =>
                  setSettings({ ...settings, site_description: e.target.value })
                }
                placeholder="Full Stack Developer + AI Solutions"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) =>
                    setSettings({ ...settings, contact_email: e.target.value })
                  }
                  placeholder="hello@example.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Teléfono</label>
                <Input
                  value={settings.contact_phone}
                  onChange={(e) =>
                    setSettings({ ...settings, contact_phone: e.target.value })
                  }
                  placeholder="+1 234 567 890"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Dirección</label>
              <Input
                value={settings.contact_address}
                onChange={(e) =>
                  setSettings({ ...settings, contact_address: e.target.value })
                }
                placeholder="City, Country"
              />
            </div>
          </CardContent>
        </Card>

        {/* Branding */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Marca</CardTitle>
            </div>
            <CardDescription>Identidad visual y configuración de marca.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Eslogan</label>
              <Input
                value={settings.branding_tagline}
                onChange={(e) =>
                  setSettings({ ...settings, branding_tagline: e.target.value })
                }
                placeholder="Full Stack Developer + AI Solutions"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Texto del Insignia</label>
              <Input
                value={settings.branding_badge}
                onChange={(e) =>
                  setSettings({ ...settings, branding_badge: e.target.value })
                }
                placeholder="FULL STACK • AI • AUTOMATION"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Tarifa Base por Hora (GTQ)</label>
              <Input
                type="number"
                value={settings.base_hourly_rate || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    base_hourly_rate: Number(e.target.value),
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* API Configuration */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Configuración de API</CardTitle>
            </div>
            <CardDescription>
              API keys de servicios externos. Los valores nunca se muestran: solo
              se indica si ya están configuradas. Escribe una nueva para reemplazarla.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium flex items-center gap-2">
                OpenAI API Key
                <Badge variant={keyFlags.api_key_openai_set ? "success" : "outline"} className="text-[10px]">
                  {keyFlags.api_key_openai_set ? "Configurada" : "No configurada"}
                </Badge>
              </label>
              <Input
                type="password"
                value={newOpenAIKey}
                onChange={(e) => setNewOpenAIKey(e.target.value)}
                placeholder={keyFlags.api_key_openai_set ? "•••••••• (dejar vacío para conservar)" : "sk-..."}
                autoComplete="off"
              />
            </div>
            <div>
              <label className="text-sm font-medium flex items-center gap-2">
                Supabase Service Key
                <Badge variant={keyFlags.api_key_supabase_set ? "success" : "outline"} className="text-[10px]">
                  {keyFlags.api_key_supabase_set ? "Configurada" : "No configurada"}
                </Badge>
              </label>
              <Input
                type="password"
                value={newSupabaseKey}
                onChange={(e) => setNewSupabaseKey(e.target.value)}
                placeholder={keyFlags.api_key_supabase_set ? "•••••••• (dejar vacío para conservar)" : "eyJ..."}
                autoComplete="off"
              />
            </div>
          </CardContent>
        </Card>

        {/* Bot Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Configuración del Bot</CardTitle>
            </div>
            <CardDescription>Configuración del bot y chat de Telegram.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Telegram Bot Username</label>
              <Input
                value={settings.telegram_bot_username}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    telegram_bot_username: e.target.value,
                  })
                }
                placeholder="yourbot"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Mensaje de Bienvenida</label>
              <Textarea
                value={settings.bot_welcome_message}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    bot_welcome_message: e.target.value,
                  })
                }
                placeholder="Hello! How can I help you today?"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Mensaje de Respaldo</label>
              <Textarea
                value={settings.bot_fallback_message}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    bot_fallback_message: e.target.value,
                  })
                }
                placeholder="I'm sorry, I didn't understand that..."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
