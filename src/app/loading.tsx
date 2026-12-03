"use client";

import { motion } from "framer-motion";
import { KairosMark } from "@/components/brand/kairos-mark";

/**
 * Route-transition loader. Next.js shows this automatically between any two
 * route segments while the next page is being fetched/rendered — e.g. when
 * a visitor clicks a listing card, this fills the screen until the detail
 * page is ready. No wiring on the nav links needed.
 *
 * Uses the inline-SVG KairosMark (not the PNG BrandMark) so it paints
 * instantly — a PNG loaded via next/image can lag behind the loading state
 * itself, leaving a blank screen until the file arrives. The mark plays its
 * built-in draw-in animation once on mount, then a soft breath repeats.
 * Accent-colored glow pulses behind it; three dots keep cadence underneath.
 */
export default function Loading() {
  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center gap-7 overflow-hidden">
      {/* Soft pulsing glow behind the mark */}
      <motion.div
        aria-hidden
        className="absolute h-64 w-64 rounded-full bg-accent/15 blur-3xl"
        animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.85, 1.1, 0.85] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* The mark — draws itself in, then breathes */}
      <motion.div
        className="relative"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.6, // start the breath after the draw-in finishes
        }}
      >
        <KairosMark animated className="h-24 w-24 text-ink" />
      </motion.div>

      {/* Three dots doing the wave — the familiar "working" cue */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-accent"
            animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.18,
            }}
          />
        ))}
      </div>

      <p className="font-display text-[11px] uppercase tracking-[0.35em] text-ink-faint">
        Kairos Homes
      </p>
    </div>
  );
}
