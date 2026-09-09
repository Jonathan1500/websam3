import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | null = null;

function createSSRProxy() {
  const noop = () => createSSRProxy();
  const promiseResolve = () => Promise.resolve({ data: null, error: null, count: null });

  return new Proxy({} as Record<string, unknown>, {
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

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Return SSR proxy if not configured
  if (!url || !key || url === "https://placeholder.supabase.co") {
    return createSSRProxy() as ReturnType<typeof createBrowserClient>;
  }

  if (typeof window === "undefined") {
    return createSSRProxy() as ReturnType<typeof createBrowserClient>;
  }

  if (client) return client;

  client = createBrowserClient(url, key);
  return client;
}
