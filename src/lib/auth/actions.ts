"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "./supabase-server";
import { isAdminEmail, isAuthConfigured } from "./config";

export type SignInState = { error: string | null };

/**
 * Email + password sign-in, executed entirely on the server.
 *
 * The password is posted to the server and exchanged with Supabase there; it
 * never appears in the client bundle. On success Supabase sets httpOnly
 * session cookies through the server client's cookie adapter.
 */
export async function signInAction(
  _prev: SignInState,
  formData: FormData
): Promise<SignInState> {
  if (!isAuthConfigured()) {
    return { error: "Supabase is not configured on this deployment." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter both your email and password." };
  }

  // Reject non-admins before spending a Supabase auth call on them.
  if (!isAdminEmail(email)) {
    return { error: "That account is not an administrator." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase is not configured on this deployment." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    // Deliberately vague: distinguishing "no such user" from "wrong password"
    // tells an attacker which emails are registered.
    return { error: "Incorrect email or password." };
  }

  // Re-check against the authenticated identity, not the submitted string.
  if (!isAdminEmail(data.user.email)) {
    await supabase.auth.signOut();
    return { error: "That account is not an administrator." };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/dashboard");
  redirect("/login");
}
