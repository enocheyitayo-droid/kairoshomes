"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, isAuthConfigured } from "./config";

/**
 * Browser-side Supabase client that shares the same cookie-based session as
 * the server client, so a sign-in performed in a Server Action is immediately
 * visible to client components (and vice versa).
 */
let cached: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isAuthConfigured()) return null;
  if (!cached) {
    cached = createBrowserClient(SUPABASE_URL!, SUPABASE_PUBLISHABLE_KEY!);
  }
  return cached;
}
