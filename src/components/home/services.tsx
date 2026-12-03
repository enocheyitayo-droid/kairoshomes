"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SERVICES: {
  tag: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  image: string;
}[] = [
  {
    tag: "Buying",
    title: "Find the one before someone else does",
    description:
      "From the first search to the final walkthrough, a buying strategy built around your budget, your must-haves, and the neighborhoods you actually want to live in.",
    cta: "Start your search",
    href: "/listings",
    image: "/images/pinecrest.jpg",
  },
  {
    tag: "Selling",
    title: "Price it right, stage it well, close faster",
    description:
      "Pricing strategy, professional staging guidance, and a marketing plan that puts your listing in front of buyers who are ready to move, not just looking.",
    cta: "Talk strategy",
    href: "/contact",
    image: "/images/aldridge.jpg",
  },
  {
    tag: "Advisory",
    title: "Guidance that doesn't stop at closing",
    description:
      "Market reports, renovation ROI, and portfolio advice for owners thinking several moves ahead &mdash; whether that's one home or a dozen.",
    cta: "Talk strategy",
    href: "/contact",
    image: "/images/marina.jpg",
  },
];

export function Services() {
  const [active, setActive] = useState(0);

  return (
    <section id="services" className="border-y border-hairline bg-surface-2/40 py-28 lg:py-36">
      <Container className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
        <Reveal className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-hairline">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0"
            >
              <div
                role="img"
                aria-label={`${SERVICES[active].tag} property`}
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url('${SERVICES[active].image}')` }}
              />
            </motion.div>
          </AnimatePresence>
        </Reveal>

        <div>
          <Reveal>
            <h2 className="font-display text-4xl tracking-tight sm:text-5xl">What I Do</h2>
          </Reveal>
          <div className="mt-10 space-y-2">
            {SERVICES.map((service, i) => (
              <Reveal key={service.tag} delay={i * 0.08}>
                <button
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={cn(
                    "w-full rounded-2xl border px-6 py-5 text-left transition-colors",
                    active === i
                      ? "border-accent/50 bg-surface-2"
                      : "border-transparent hover:border-hairline"
                  )}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                    {service.tag}
                  </span>
                  <h3 className="mt-2 font-display text-xl">{service.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{service.description}</p>
                  <Link
                    href={service.href}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent"
                  >
                    {service.cta} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
