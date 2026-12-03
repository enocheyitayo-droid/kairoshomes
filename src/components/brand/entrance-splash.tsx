"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KairosMark } from "./kairos-mark";

const SEEN_KEY = "kairos-homes:splash-seen";
const VISIBLE_MS = 1700;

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
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-surface"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <KairosMark animated className="h-20 w-20 text-ink" />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5 }}
            className="font-display text-xl tracking-[0.2em] text-ink"
          >
            KAIROS <span className="text-accent">HOMES</span>
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
