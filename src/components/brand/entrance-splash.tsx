"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLockup } from "./brand-logo";

const SEEN_KEY = "kairos-homes:splash-seen";
const VISIBLE_MS = 2000;

/**
 * Full-screen brand moment on arrival, built on the real Kairos Homes
 * lockup (the K whose leg resolves into a house, over KAIROS HOMES).
 *
 * Shows once per browser session — the sessionStorage flag means a refresh
 * will not replay it. Clear `kairos-homes:splash-seen`, or open a private
 * window, to see it again.
 */
export function EntranceSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SEEN_KEY)) return;
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // sessionStorage unavailable — just skip the splash
      return;
    }
    setVisible(true);
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = "";
    }, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-10 bg-surface"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Warm glow breathing behind the lockup */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute h-80 w-80 rounded-full bg-accent/15 blur-3xl motion-reduce:hidden"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0, 0.7, 0.45], scale: [0.8, 1.1, 1] }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          />

          {/* The real logo, rising gently into place */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <BrandLockup width={240} priority />
          </motion.div>

          {/* Hairline that fills left-to-right for the length of the splash */}
          <div className="relative h-px w-40 overflow-hidden bg-hairline">
            <motion.div
              className="absolute inset-y-0 left-0 bg-accent"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: VISIBLE_MS / 1000, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
