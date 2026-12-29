import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

export const QUERY_TIMEOUT_MS = 5000;

// Sin cookies ni sesión: el único cliente que puede usarse dentro de "use cache".
export function createPublicClient(): SupabaseClient {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
