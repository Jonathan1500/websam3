import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdminAal2 } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * API de configuración del sitio. Reemplaza el acceso directo del cliente a la
 * tabla `settings` (que expondría api_key_openai / api_key_supabase con la
 * anon key si la tabla no tiene RLS). Las API keys JAMÁS se devuelven al
 * cliente: solo un booleano indicando si están configuradas.
 */

const SettingsSchema = z.object({
  site_name: z.string().max(200).optional(),
  site_description: z.string().max(1000).optional(),
  contact_email: z.string().email().max(254).optional(),
  contact_phone: z.string().max(50).optional(),
  contact_address: z.string().max(300).optional(),
  telegram_bot_username: z.string().max(100).optional(),
  branding_tagline: z.string().max(300).optional(),
  branding_badge: z.string().max(200).optional(),
  base_hourly_rate: z.number().min(0).max(100000).optional(),
  bot_welcome_message: z.string().max(2000).optional(),
  bot_fallback_message: z.string().max(2000).optional(),
  // Solo escritura: si vienen presentes se guardan; nunca se retornan.
  api_key_openai: z.string().min(10).max(500).optional(),
  api_key_supabase: z.string().min(10).max(500).optional(),
});

function maskKey(key: unknown): boolean {
  return typeof key === "string" && key.length > 0;
}

export async function GET() {
  const { error } = await requireAdminAal2();
  if (error) return error;

  try {
    const supabase = await createServiceClient();
    const { data, error: dbError } = await supabase
      .from("settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (dbError) {
      console.error("[Settings API] Fetch error:", dbError.message);
      return NextResponse.json({ error: "Error al cargar configuración" }, { status: 500 });
    }

    const row = (data ?? {}) as Record<string, unknown>;

    // Respuesta sin secretos: solo flags de configuración.
    const safeSettings = {
      site_name: row.site_name ?? "",
      site_description: row.site_description ?? "",
      contact_email: row.contact_email ?? "",
      contact_phone: row.contact_phone ?? "",
      contact_address: row.contact_address ?? "",
      telegram_bot_username: row.telegram_bot_username ?? "",
      branding_tagline: row.branding_tagline ?? "",
      branding_badge: row.branding_badge ?? "",
      base_hourly_rate: row.base_hourly_rate ?? 75,
      bot_welcome_message: row.bot_welcome_message ?? "",
      bot_fallback_message: row.bot_fallback_message ?? "",
      api_key_openai_set: maskKey(row.api_key_openai),
      api_key_supabase_set: maskKey(row.api_key_supabase),
    };

    return NextResponse.json({ settings: safeSettings });
  } catch (err) {
    console.error("[Settings API] Error:", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const { error } = await requireAdminAal2();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = SettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();

    // ¿Existe la fila de settings?
    const { data: existing } = await supabase
      .from("settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    const { api_key_openai, api_key_supabase, ...rest } = parsed.data;
    const payload: Record<string, unknown> = { ...rest };

    if (api_key_openai !== undefined) payload.api_key_openai = api_key_openai;
    if (api_key_supabase !== undefined) payload.api_key_supabase = api_key_supabase;

    if (existing?.id) {
      const { error: updateError } = await supabase
        .from("settings")
        .update(payload)
        .eq("id", existing.id);
      if (updateError) {
        console.error("[Settings API] Update error:", updateError.message);
        return NextResponse.json({ error: "Error al guardar" }, { status: 500 });
      }
    } else {
      const { error: insertError } = await supabase
        .from("settings")
        .insert(payload);
      if (insertError) {
        console.error("[Settings API] Insert error:", insertError.message);
        return NextResponse.json({ error: "Error al crear configuración" }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Settings API] Error:", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
