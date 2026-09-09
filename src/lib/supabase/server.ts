import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function createSSRProxy() {
  const promiseResolve = () => Promise.resolve({ data: null, error: null, count: null });
  return new Proxy({} as Record<string, unknown>, {
    get(_target, prop) {
      if (prop === "from" || prop === "auth" || prop === "storage" || prop === "rpc") {
        return () => new Proxy({} as Record<string, unknown>, {
          get: () => (..._args: unknown[]) => promiseResolve(),
        });
      }
      return () => promiseResolve();
    },
  });
}

export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url === "https://placeholder.supabase.co") {
    return createSSRProxy() as ReturnType<typeof createServerClient>;
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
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
          // Server Component
        }
      },
    },
  });
}

export async function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey || url === "https://placeholder.supabase.co") {
    return createSSRProxy() as ReturnType<typeof createServerClient>;
  }

  const { createClient: createSupabaseClient } = await import(
    "@supabase/supabase-js"
  );
  return createSupabaseClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  }) as ReturnType<typeof createServerClient>;
}
