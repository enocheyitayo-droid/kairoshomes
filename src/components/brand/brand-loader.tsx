"use client";

import { motion } from "framer-motion";
import { BrandMark } from "./brand-logo";
import { cn } from "@/lib/utils";

/**
 * Loading animation built around the REAL Kairos Homes mark (the K whose leg
 * resolves into a house), not the hand-drawn SVG approximation.
 *
 * The mark stands on its own: a warm glow behind it and the wordmark below,
 * with no ring around it. The glow and wordmark are CSS, so they paint on the
 * very first frame — a PNG can arrive a beat after a loading state begins, and
 * this way the screen is never blank while it downloads. `priority` asks
 * Next.js to preload the file.
 *
 * `motion-reduce:` variants drop the looping keyframes for visitors who have
 * asked their OS to reduce motion.
 */
export function BrandLoader({
  className,
  label = "Kairos Homes",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex min-h-[70vh] flex-col items-center justify-center gap-8 overflow-hidden",
        className
      )}
      role="status"
      aria-live="polite"
    >
      {/* Warm amber glow, breathing behind the mark */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute h-64 w-64 rounded-full bg-accent/15 blur-3xl motion-reduce:hidden"
        animate={{ opacity: [0.25, 0.6, 0.25], scale: [0.9, 1.08, 0.9] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative flex h-28 w-28 items-center justify-center">
        <motion.div
          className="relative"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <BrandMark size={56} priority />
        </motion.div>
      </div>

      <motion.p
        className="font-display text-[11px] uppercase tracking-[0.4em] text-ink-faint"
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        {label}
      </motion.p>

      <span className="sr-only">Loading…</span>
    </div>
  );
}
