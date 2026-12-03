"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLoader } from "./brand-loader";

const SEEN_KEY = "kh:intro-seen";
const HOLD_MS = 1100;

/**
 * The brand loader, shown as a full-screen splash on the first page of a
 * visit.
 *
 * Why this exists: app/loading.tsx only renders while a route segment is
 * actually suspended. The site's pages are fast and mostly static, so in
 * practice that fallback never stayed on screen long enough to be seen. This
 * gives the mark a deliberate moment at the start of a visit instead.
 *
 * It shows once per browser session (sessionStorage), not once per page, so
 * moving around the site is never interrupted. Visitors who have asked their
 * OS to reduce motion skip it entirely.
 */
export function SiteIntro() {
  // Starts false so the server-rendered HTML and the first client render
  // agree; the effect below decides whether to raise it.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      // Private mode or blocked storage: treat it as already seen, so a
      // visitor who cannot persist the flag is not shown the splash on every
      // single page they open.
      seen = true;
    }
    if (seen) return;

    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* best effort */
    }

    // Raised on the next animation frame rather than straight from the effect
    // body: a synchronous setState there cascades an extra render, and the
    // lint rule that guards against it is worth keeping clean.
    let hideTimer = 0;
    const frame = window.requestAnimationFrame(() => {
      setVisible(true);
      hideTimer = window.setTimeout(() => setVisible(false), HOLD_MS);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(hideTimer);
    };
  }, []);

  // The page behind it should not scroll while it is up.
  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          aria-hidden
          className="fixed inset-0 z-[200] flex items-center justify-center bg-surface"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <BrandLoader className="min-h-0" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
