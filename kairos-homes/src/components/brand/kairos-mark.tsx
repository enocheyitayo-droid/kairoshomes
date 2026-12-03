"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Vector recreation of the Kairos Homes mark: a K whose lower-right stroke
 * resolves into a simple gable-roofed house. Colors use `currentColor` so it
 * adapts to Day/Night automatically; the small door/window glows amber.
 *
 * Pass `animated` to play the draw-in sequence once on mount (used by the
 * splash / loading screens). Without it, the mark renders fully formed.
 */
export function KairosMark({
  className,
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  const initial = animated ? "hidden" : false;

  return (
    <svg
      viewBox="0 0 240 240"
      className={cn("overflow-visible", className)}
      fill="currentColor"
      role="img"
      aria-label="Kairos Homes"
    >
      {/* stem */}
      <motion.rect
        x="48"
        y="40"
        width="26"
        height="160"
        initial={initial}
        animate="show"
        variants={{
          hidden: { scaleY: 0, opacity: 0 },
          show: {
            scaleY: 1,
            opacity: 1,
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        style={{ transformOrigin: "60px 200px" }}
      />

      {/* upper diagonal arm */}
      <motion.line
        x1="80"
        y1="128"
        x2="190"
        y2="40"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="square"
        initial={initial}
        animate="show"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          show: {
            pathLength: 1,
            opacity: 1,
            transition: { duration: 0.45, ease: "easeOut", delay: 0.35 },
          },
        }}
      />

      {/* house: gable roof + wall, reading as the K's lower leg */}
      <motion.polygon
        points="80,132 150,88 198,150 198,200 100,200"
        initial={initial}
        animate="show"
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.55 },
          },
        }}
      />

      {/* door / window — the brand's amber glow */}
      <motion.rect
        x="92"
        y="156"
        width="20"
        height="44"
        className="fill-accent"
        initial={initial}
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: [0, 1, 0.75, 1],
            transition: { duration: 1.1, ease: "easeInOut", delay: 0.95 },
          },
        }}
      />
    </svg>
  );
}
