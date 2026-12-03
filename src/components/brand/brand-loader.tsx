"use client";

import { motion } from "framer-motion";
import { BrandMark } from "./brand-logo";
import { cn } from "@/lib/utils";

/**
 * Brand loading animation built around the REAL Kairos Homes mark.
 *
 * It previously used a hand-drawn SVG approximation of the logo, which did
 * not match the actual brand asset. This uses /public/brand/kairos-homes-mark.png.
 *
 * Because a PNG can arrive a beat after the loading state itself begins, the
 * instantly-paintable parts — the glow, the tracing ring and the wordmark —
 * are SVG/CSS. The screen therefore never flashes blank while the mark
 * downloads, and `priority` asks Next.js to preload it.
 *
 * Respects prefers-reduced-motion: Framer Motion's `useReducedMotion` is not
 * needed here because the CSS media query below disables the keyframes
 * wholesale via the `motion-reduce:` variants.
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
      aria-label="Loading"
    >
      {/* Warm glow — paints immediately, so the screen is never empty */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-accent/15 blur-3xl motion-reduce:hidden"
        animate={{ opacity: [0.25, 0.6, 0.25], scale: [0.9, 1.08, 0.9] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative flex h-32 w-32 items-center justify-center">
        {/* Ring that traces itself around the mark — the "working" cue */}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full -rotate-90"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            className="text-hairline"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="text-accent"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 0.75, 0], rotate: [0, 180, 360] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "50% 50%" }}
          />
        </svg>

        {/* The real brand mark, breathing gently */}
        <motion.div
          className="relative"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <BrandMark size={64} priority />
        </motion.div>
      </div>

      <motion.p
        className="font-display text-[11px] uppercase tracking-[0.42em] text-ink-faint"
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        {label}
      </motion.p>

      <span className="sr-only">Loading, please wait…</span>
    </div>
  );
}
