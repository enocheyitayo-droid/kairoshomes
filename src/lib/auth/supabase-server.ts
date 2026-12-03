import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, isAuthConfigured } from "./config";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 *
 * Sessions live in httpOnly cookies, so the access token is never readable
 * from JavaScript in the browser — unlike the old
 * NEXT_PUBLIC_DASHBOARD_PASSWORD gate, which shipped the password inside the
 * client bundle for anyone to read in DevTools.
 *
 * Returns null when Supabase env vars are absent so callers can degrade
 * gracefully instead of throwing during a build with no secrets configured.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  if (!isAuthConfigured()) return null;

  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL!, SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Harmless: proxy.ts refreshes the session cookie on every request,
          // so the token stays current regardless.
        }
      },
    },
  });
}
