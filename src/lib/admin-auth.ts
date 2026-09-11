import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import {
  createServerClientFromCookies,
  sessionHasAal2,
} from "@/lib/mfa";

/**
 * Verifica que la petición provenga de una sesión válida de Supabase.
 * Retorna el usuario o null. Utiliza las cookies de la petición (ssr).
 */
export async function getSessionUser(): Promise<{
  id: string;
  email?: string;
} | null> {
  try {
    const supabase = await createServerClientFromCookies();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;
    return { id: user.id, email: user.email ?? undefined };
  } catch {
    return null;
  }
}

/**
 * Requerido en TODA ruta API admin: verifica sesión válida.
 * Retorna el usuario o una respuesta 401 lista para retornar.
 */
export async function requireAdmin(): Promise<
  { user: { id: string; email?: string }; error: null } | { user: null; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "No autorizado. Inicia sesión como administrador." },
        { status: 401 }
      ),
    };
  }
  return { user, error: null };
}

/**
 * Requerido en rutas/páginas admin sensibles: sesión válida CON segundo
 * factor verificado (AAL2). Sin 2FA completado responde 403 para APIs
 * (el login redirige a /admin-login para completar el flujo).
 */
export async function requireAdminAal2(): Promise<
  { user: { id: string; email?: string }; error: null } | { user: null; error: NextResponse }
> {
  const result = await requireAdmin();
  if (result.error) return result;

  try {
    const supabase = await createServerClientFromCookies();
    if (!(await sessionHasAal2(supabase))) {
      return {
        user: null,
        error: NextResponse.json(
          { error: "Se requiere el segundo factor (2FA). Completa la verificación." },
          { status: 403 }
        ),
      };
    }
  } catch {
    return {
      user: null,
      error: NextResponse.json({ error: "No autorizado." }, { status: 401 }),
    };
  }

  return { user: result.user, error: null };
}

/**
 * Igual que requireAdminAal2 pero para Server Components: redirige a
 * /admin-login en lugar de responder 401/403.
 */
export async function requireAdminAal2Page(): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect("/admin-login");

  try {
    const supabase = await createServerClientFromCookies();
    if (!(await sessionHasAal2(supabase))) redirect("/admin-login");
  } catch {
    redirect("/admin-login");
  }
}

/**
 * Compara dos strings en tiempo constante para evitar timing attacks
 * al validar tokens/secrets Bearer.
 */
export function safeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);

  // Longitudes distintas: comparar bufA contra sí mismo (tiempo constante
  // respecto al contenido) y retornar false.
  const len = Math.max(bufA.length, bufB.length);
  let result = 0;
  for (let i = 0; i < len; i++) {
    result |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return bufA.length === bufB.length && result === 0;
}
