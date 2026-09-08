"use client";

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";

export function useSupabase(): SupabaseClient {
  const [client] = useState<SupabaseClient>(() => {
    if (typeof window === "undefined") {
      // During SSR, return a mock that gets replaced on client
      return createClient();
    }
    return createClient();
  });

  return client;
}
