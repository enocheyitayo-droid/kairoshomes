"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { BrandMark } from "@/components/brand/brand-logo";

/**
 * Soft password gate for the /dashboard route.
 *
 * Behavior is controlled by one env var: NEXT_PUBLIC_DASHBOARD_PASSWORD.
 *   - UNSET → gate is disabled; dashboard loads immediately (demo mode).
 *   - SET   → gate shows a login form before the dashboard mounts; a
 *             successful match is remembered in sessionStorage for the tab's
 *             lifetime (survives navigation, cleared when the tab closes).
 *
 * Important: because NEXT_PUBLIC_* env vars ship in the client bundle, anyone
 * who views the compiled JS can read this password. This is a "soft" gate
 * intended to keep casual visitors (and search engines) out of the demo
 * dashboard — NOT a real auth system. For production/admin auth, swap this
 * for Supabase Auth (email + password, magic link, or OAuth) and remove
 * NEXT_PUBLIC_DASHBOARD_PASSWORD. See SUPABASE_SETUP.md for the upgrade path.
 */

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_DASHBOARD_PASSWORD;
const UNLOCK_KEY = "kairos-homes:dashboard-unlocked";

function isGateEnabled(): boolean {
  return Boolean(ADMIN_PASSWORD && ADMIN_PASSWORD.length > 0);
}

export function DashboardPasswordGate({ children }: { children: React.ReactNode }) {
  // Start "unlocked" when the gate is disabled; otherwise locked until the
  // sessionStorage flag is confirmed. SSR safety: default to false, set after
  // mount so the server render never reveals dashboard markup behind the gate.
  const [unlocked, setUnlocked] = useState(!isGateEnabled());
  const [hydrated, setHydrated] = useState(!isGateEnabled());
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isGateEnabled()) return;
    try {
      if (sessionStorage.getItem(UNLOCK_KEY) === "1") {
        setUnlocked(true);
      }
    } catch {
      /* sessionStorage unavailable (e.g. privacy mode) — just require login */
    }
    setHydrated(true);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      try {
        sessionStorage.setItem(UNLOCK_KEY, "1");
      } catch {
        /* ignore storage failure — gate still opens for this render */
      }
      setUnlocked(true);
    } else {
      setError("Wrong password. Try again.");
      setPassword("");
    }
  }

  // Avoid flashing dashboard content during the brief SSR→CSR gap when the
  // gate is on. On the server we render nothing visible under the gate.
  if (!hydrated) {
    return <div className="min-h-screen bg-surface" aria-hidden />;
  }

  if (unlocked) return <>{children}</>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 text-ink">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-hairline bg-surface-2 p-8 shadow-xl"
      >
        <div className="flex flex-col items-center gap-3">
          <BrandMark size={44} />
          <h1 className="font-display text-xl">Admin dashboard</h1>
          <p className="text-center text-sm text-ink-muted">
            Enter the admin password to continue.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <Input
              type="password"
              autoFocus
              required
              placeholder="Password"
              className="pl-9"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </div>
      </form>
    </div>
  );
}
