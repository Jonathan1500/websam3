import { createBrowserClient } from "@supabase/ssr";

type SupabaseLike = ReturnType<typeof createBrowserClient>;

function createSSRProxy(): SupabaseLike {
  const noop = () => createSSRProxy();
  const promiseResolve = () => Promise.resolve({ data: null, error: null, count: null });

  return new Proxy({} as SupabaseLike, {
    get(_target, prop) {
      if (prop === "from" || prop === "auth" || prop === "storage" || prop === "rpc") {
        return () => new Proxy({} as Record<string, unknown>, {
          get: () => (..._args: unknown[]) => promiseResolve(),
        });
      }
      if (prop === "channel" || prop === "removeChannel" || prop === "removeAllChannels") {
        return noop;
      }
      if (typeof prop === "symbol") return undefined;
      return noop;
    },
  });
}

let client: SupabaseLike | null = null;

export function createClient(): SupabaseLike {
  if (typeof window === "undefined") {
    return createSSRProxy();
  }

  if (client) return client;

  client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  return client;
}
