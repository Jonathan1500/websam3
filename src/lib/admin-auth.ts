import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

/**
 * Verifica que la petición provenga de una sesión válida de Supabase.
 * Retorna el usuario o null. Utiliza las cookies de la petición (ssr).
 */
export async function getSessionUser(): Promise<{
  id: string;
  email?: string;
} | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url === "https://placeholder.supabase.co") {
    return null;
  }

  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(url, anonKey, {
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

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;
    return { id: user.id, email: user.email };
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
