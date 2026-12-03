"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, type Variants } from "framer-motion";

const defaultVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

// Some mobile browser / touch-emulation combinations fail to fire the
// scroll-triggered IntersectionObserver callback reliably (observed under
// full mobile device emulation). Since whileInView content that never
// reveals is effectively missing content, we back it with a ref + useInView
// check *and* an unconditional timeout fallback, so content is guaranteed to
// appear even in the rare case the viewport observer never fires.
const FALLBACK_MS = 900;

// Shared primitive behind Reveal/Stagger, also used directly by components
// (ListingCard, JournalCard, etc.) that need their own motion.div with
// whileHover/custom transitions but still want the same guaranteed-visible
// scroll-reveal behavior instead of duplicating (and re-breaking) the logic.
export function useRevealInView(amount = 0.1) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ref = useRef<any>(null);
  const inView = useInView(ref, { once: true, amount });
  const [forced, setForced] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setForced(true), FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return { ref, show: inView || forced };
}

export function Reveal({
  children,
  className,
  delay = 0,
  variants = defaultVariants,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variants?: Variants;
  as?: "div" | "section" | "li";
}) {
  const { ref, show } = useRevealInView(0.1);
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      ref={ref}
      className={className}
      initial="hidden"
      animate={show ? "show" : "hidden"}
      variants={variants}
      transition={{ delay }}
    >
      {children}
    </MotionTag>
  );
}

export function Stagger({
  children,
  className,
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const { ref, show } = useRevealInView(0.1);
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={show ? "show" : "hidden"}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  );
}
