import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabasePublicEnv } from "./env";
import type { Database } from "./types";

/**
 * Anonymous client for the public catalog. Unlike createSupabaseServerClient it
 * reads no cookies, so pages that use it can be prerendered and cached.
 */
export function createSupabasePublicClient() {
  const { publishableKey, url } = getSupabasePublicEnv();

  return createClient<Database>(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
