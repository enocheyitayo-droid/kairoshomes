/**
 * Shared Supabase credentials + admin allowlist.
 *
 * Key naming: Supabase renamed the browser-safe key from "anon key" to
 * "publishable key". Projects in the wild have either name in their env, so
 * we accept both and prefer whichever is set. (This project's .env used
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY while the code only read
 * NEXT_PUBLIC_SUPABASE_ANON_KEY, which silently disabled Supabase entirely.)
 *
 * NOTE: these must be referenced as full literal `process.env.X` expressions,
 * never computed, or Next.js cannot inline them into the client bundle.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function isAuthConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

/**
 * Server-only allowlist. A Supabase project may hold many users (buyers
 * signing up later, for instance); only these addresses may open /dashboard.
 * Comma-separated, case-insensitive. Server-only — never NEXT_PUBLIC_.
 *
 * If ADMIN_EMAILS is unset, ANY authenticated Supabase user is treated as an
 * admin. That is deliberate (keeps a single-admin setup zero-config) but it
 * means you should set it as soon as a second user can exist.
 */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const list = adminEmails();
  if (list.length === 0) return true;
  return list.includes(email.toLowerCase());
}
