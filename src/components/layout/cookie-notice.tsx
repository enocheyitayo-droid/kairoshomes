"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const CHOICE_KEY = "kh:cookie-choice";

/**
 * A short cookie notice.
 *
 * What it honestly is: this site stores a few things in the browser itself —
 * the chosen theme, the seeded demo data, and the Supabase sign-in session for
 * the dashboard. It runs no advertising or third-party tracking, so there is
 * nothing here to switch off and the banner does not pretend to offer a
 * choice it cannot honour. "Decline" is therefore not offered; the notice
 * tells the visitor what is kept and lets them dismiss it.
 *
 * The dismissal itself is remembered in localStorage, which is the one thing
 * this banner adds — and only after the visitor clicks.
 */
export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let answered = true;
    try {
      answered = window.localStorage.getItem(CHOICE_KEY) !== null;
    } catch {
      // Storage blocked: showing a banner we could never dismiss would be
      // worse than not showing it at all.
      answered = true;
    }
    if (answered) return;

    // A beat after the page settles, so it does not fight the intro splash
    // or the first paint for attention.
    const timer = window.setTimeout(() => setVisible(true), 1600);
    return () => window.clearTimeout(timer);
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(CHOICE_KEY, "acknowledged");
    } catch {
      /* best effort — the banner still closes for this visit */
    }
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="region"
          aria-label="Cookie notice"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
          // bottom-24 on phones keeps clear of the floating theme toggle.
          className="fixed inset-x-3 bottom-24 z-[70] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-sm"
        >
          <div className="rounded-2xl border border-hairline bg-surface-2/95 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.22)] backdrop-blur">
            <p className="font-display text-base">A note on cookies</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              We keep a little in your browser — your light or dark preference, the
              listings this site shows you, and your sign-in if you use the dashboard.
              No advertising, and no third-party tracking.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Button onClick={dismiss} className="flex-1 sm:flex-none">
                Got it
              </Button>
              <Link
                href="/contact"
                className="text-xs font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Questions?
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
