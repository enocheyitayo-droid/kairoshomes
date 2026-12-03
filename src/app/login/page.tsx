import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { BrandMark } from "@/components/brand/brand-logo";
import { LoginForm } from "@/components/auth/login-form";
import { getAdminUser } from "@/lib/auth/dal";
import { isAuthConfigured } from "@/lib/auth/config";

export const metadata: Metadata = {
  title: "Admin sign in · Kairos Homes",
  // Keep the admin door out of search results.
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const configured = isAuthConfigured();

  // Already signed in? Skip the form.
  if (configured && (await getAdminUser())) redirect("/dashboard");

  const { reason } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-16 text-ink">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-3 text-center">
          <BrandMark size={48} priority />
          <h1 className="font-display text-2xl">Admin sign in</h1>
          <p className="text-sm text-ink-muted">
            Restricted to Kairos Homes administrators.
          </p>
        </div>

        {!configured ? (
          <div className="mt-8 rounded-xl border border-hairline bg-surface-2 p-5 text-sm text-ink-muted">
            <p className="font-medium text-ink">Authentication is not configured.</p>
            <p className="mt-2">
              Set <code className="text-accent">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="text-accent">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in your
              environment, then redeploy. See <code>SUPABASE_SETUP.md</code>.
            </p>
          </div>
        ) : (
          <>
            {reason === "required" && (
              <p className="mt-6 rounded-lg bg-surface-2 px-3 py-2 text-center text-xs text-ink-muted">
                Please sign in to open the dashboard.
              </p>
            )}
            <LoginForm />
          </>
        )}

        <p className="mt-8 text-center text-xs text-ink-faint">
          <Link href="/" className="hover:text-ink">
            ← Back to site
          </Link>
        </p>
      </div>
    </div>
  );
}
