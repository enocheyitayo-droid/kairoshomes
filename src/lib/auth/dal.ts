import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase-server";
import { isAdminEmail, isAuthConfigured } from "./config";

export type AdminUser = {
  id: string;
  email: string;
};

/**
 * Data Access Layer for admin auth.
 *
 * Per the Next.js authentication guide, the auth check lives here and is
 * called from the page (a Server Component) rather than from a layout:
 * layouts do not re-render on navigation, and a layout cannot stop the rest
 * of a route from rendering or from appearing in the RSC payload.
 *
 * `cache` dedupes the Supabase round-trip across a single render pass.
 */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  // getUser() revalidates the token with Supabase's auth server on every call.
  // getSession() only decodes the cookie and is spoofable, so it must not be
  // used for an authorization decision.
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  if (!isAdminEmail(data.user.email)) return null;

  return { id: data.user.id, email: data.user.email ?? "" };
});

/**
 * Require an admin. Redirects to /login instead of returning when the visitor
 * is not a signed-in admin, so callers can treat the result as guaranteed.
 */
export async function requireAdmin(): Promise<AdminUser> {
  if (!isAuthConfigured()) redirect("/login?reason=unconfigured");

  const user = await getAdminUser();
  if (!user) redirect("/login?reason=required");

  return user;
}
