"use client";

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./types";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | undefined;

/**
 * Supabase client for the browser. The public variables are read by their
 * literal names so Next.js inlines them into the client bundle; a lookup by
 * a computed name (as in ./env) stays undefined in the browser.
 * Returns null when they are missing, so callers can degrade gracefully.
 */
export function createSupabaseBrowserClient() {
  if (browserClient) {
    return browserClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    return null;
  }

  browserClient = createBrowserClient<Database>(url, publishableKey);

  return browserClient;
}
