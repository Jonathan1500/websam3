import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * 2FA (TOTP) con el MFA nativo de Supabase Auth.
 * AAL1 = sesión solo con contraseña. AAL2 = sesión con segundo factor verificado.
 * El panel admin exige AAL2 en todo momento.
 */

export type MfaStatus = "not_enrolled" | "pending_verification" | "active" | "unknown";

/** Estado de MFA del usuario de la sesión del cliente dado. */
export async function getMfaStatus(
  supabase: SupabaseClient
): Promise<{ status: MfaStatus; factorId: string | null }> {
  const { data: aal, error: aalError } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalError || !aal) return { status: "unknown", factorId: null };

  if (aal.currentLevel === "aal2" || aal.nextLevel === "aal2") {
    return { status: "active", factorId: null };
  }

  // AAL1: ¿tiene factores verificados (ya enrolado) o está a mitad de enrolamiento?
  // Nota: data.totp solo incluye factores VERIFICADOS; los unverified están en .all
  const { data: factorsData, error } = await supabase.auth.mfa.listFactors();
  if (error || !factorsData) return { status: "unknown", factorId: null };

  const verifiedTotp = factorsData.all.find(
    (f) => f.factor_type === "totp" && f.status === "verified"
  );
  if (verifiedTotp) return { status: "pending_verification", factorId: verifiedTotp.id };

  const unverified = factorsData.all.find(
    (f) => f.factor_type === "totp" && f.status === "unverified"
  );
  if (unverified) return { status: "not_enrolled", factorId: unverified.id };

  return { status: "not_enrolled", factorId: null };
}

/**
 * Server-side: ¿la sesión (por cookies) alcanzó AAL2?
 * Se usa en rutas API admin y páginas admin server-rendered.
 */
export async function sessionHasAal2(
  supabase: Awaited<ReturnType<typeof createServerClientFromCookies>>
): Promise<boolean> {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || !data) return false;
  return data.currentLevel === "aal2";
}

// Re-export para no duplicar la creación del cliente server en cada ruta.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createServerClientFromCookies() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || url === "https://placeholder.supabase.co") {
    throw new Error("Supabase no está configurado");
  }

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component / Route Handler: ignorar si no se puede setear
        }
      },
    },
  });
}
