"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useTheme } from "@/lib/theme-provider";
import { ArrowUpRight, MapPin } from "lucide-react";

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
    <section className="relative isolate overflow-hidden bg-[#dce8e7]">
      <div className="absolute inset-0 -z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, scale: 1.035 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] as const }}
            className={`absolute inset-0 bg-cover bg-[center_55%] ${mode === "night" ? "brightness-[0.55] saturate-[0.8]" : ""}`}
            style={{ backgroundImage: "url('/images/hero-home.jpg')" }}
          />
        </AnimatePresence>
        <div className={`absolute inset-0 ${mode === "night" ? "bg-gradient-to-b from-[#09111b]/45 via-[#09111b]/10 to-[#09111b]/80" : "bg-gradient-to-b from-white/50 via-white/15 to-black/50"}`} />
      </div>

      <Container className="relative flex min-h-[660px] flex-col items-center justify-center pb-20 pt-32 text-center sm:min-h-[min(900px,100svh)] sm:pb-28">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className={`mx-auto max-w-4xl rounded-[2rem] border px-5 py-8 shadow-[0_24px_80px_rgba(14,26,21,0.12)] backdrop-blur-sm sm:px-10 sm:py-10 ${mode === "night" ? "border-white/10 bg-black/25" : "border-white/45 bg-white/30"}`}
        >
          <motion.span
            variants={item}
            className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/60 bg-white/85 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#765b2f] shadow-sm backdrop-blur-md"
          >
            <MapPin className="h-3.5 w-3.5" /> Thoughtful real estate, considered living
          </motion.span>
          <motion.h1
            variants={item}
            className={`font-display text-balance text-5xl leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-[5.5rem] ${mode === "night" ? "text-white" : "text-[#15211d]"}`}
          >
            Find the place you&rsquo;ll love <span className="italic text-inherit">to come home to.</span>
          </motion.h1>
          <motion.p variants={item} className={`mx-auto mt-6 max-w-xl text-base leading-7 sm:text-lg ${mode === "night" ? "text-white/75" : "text-[#33423d]"}`}>
            Handpicked homes, thoughtful guidance, and a better way to find where your next chapter begins.
          </motion.p>
          <motion.div variants={item} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/listings" size="lg" className="rounded-full px-7 shadow-lg shadow-black/10">
              Browse homes <ArrowUpRight className="ml-1 h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg" className="rounded-full border-white/60 bg-white/80 px-7 text-[#1e2924] shadow-lg shadow-black/5 backdrop-blur-md hover:bg-white">
              Schedule a visit
            </ButtonLink>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
