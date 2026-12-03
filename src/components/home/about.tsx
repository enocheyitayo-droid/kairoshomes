"use client";

import { Reveal } from "@/components/ui/reveal";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { BrandLockup } from "@/components/brand/brand-logo";

export function About() {
  return (
    <section id="about" className="py-28 lg:py-36">
      <Container className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
        <Reveal>
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Our Philosophy
          </span>
          <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
            About Kairos Homes
          </h2>
          <p className="mt-6 text-ink-muted leading-relaxed">
            Real estate isn&rsquo;t a transaction. It&rsquo;s a craft, built on
            years of walking the neighborhoods, knowing the builders who built
            the homes, and matching the right keys to the right hands.
          </p>
          <p className="mt-4 text-ink-muted leading-relaxed">
            From the first walkthrough to the closing handshake, you work with
            one person who knows the streets, the schools, and what makes a
            property worth your weekend. No switchboard, no handoffs &mdash;
            just direct, honest representation that lives or dies on getting
            it right.
          </p>
          <ButtonLink href="/contact" variant="secondary" className="mt-8">
            Our Philosophy
          </ButtonLink>
        </Reveal>
        <Reveal delay={0.15} className="relative mx-auto aspect-[3/4] w-full max-w-sm">
          {/* Brand plate: the logo on a quiet panel, replacing the old
              skyline illustration. The glow sits behind the lockup so the
              mark reads as the focal point rather than decoration. */}
          <div className="relative flex h-full w-full flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl border border-hairline bg-surface-2">
            <div
              aria-hidden
              className="pointer-events-none absolute h-64 w-64 rounded-full bg-accent/12 blur-3xl"
            />
            <BrandLockup width={190} className="relative" />
            <div className="relative h-px w-16 bg-hairline" />
            <p className="relative text-[10px] uppercase tracking-[0.35em] text-ink-faint">
              Lagos &middot; Abuja
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
