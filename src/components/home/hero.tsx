"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { HeroPhoto } from "@/components/ui/photo";
import { useTheme } from "@/lib/theme-provider";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

export function Hero() {
  const { mode } = useTheme();

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as const }}
            className="h-full w-full"
          >
            <div className="relative h-full w-full opacity-30 sm:opacity-100">
              <HeroPhoto alt="Kairos Homes featured property" className="h-full w-full" priority />
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-surface/35 sm:via-surface/40 sm:to-surface/10" />
      </div>

      <Container className="relative flex min-h-[86vh] flex-col justify-center py-32">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-2xl">
          <motion.span
            variants={item}
            className="mb-5 inline-flex w-fit items-center rounded-full border border-hairline bg-surface-2/70 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-accent backdrop-blur"
          >
            Kairos Homes
          </motion.span>
          <motion.h1
            variants={item}
            className="font-display text-balance text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Find the <span className="text-accent">place</span> you&rsquo;ll love
            to come <span className="text-accent">home</span> to.
          </motion.h1>
          <motion.p variants={item} className="mt-6 max-w-lg text-lg text-ink-muted">
            Handpicked listings and personal guidance for buying, selling, and
            settling in.
          </motion.p>
          <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/listings" size="lg">
              Browse Listings
            </ButtonLink>
            <ButtonLink href="/#contact" variant="secondary" size="lg">
              Schedule a Call
            </ButtonLink>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
