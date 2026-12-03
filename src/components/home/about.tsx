"use client";

import { Reveal } from "@/components/ui/reveal";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { ArchArt } from "@/components/illustrations/arch-art";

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
          <ButtonLink href="/#contact" variant="secondary" className="mt-8">
            Our Philosophy
          </ButtonLink>
        </Reveal>
        <Reveal delay={0.15} className="relative mx-auto aspect-[3/4] w-full max-w-sm">
          <ArchArt variant="skyline-wire" className="h-full w-full rounded-2xl border border-hairline" />
        </Reveal>
      </Container>
    </section>
  );
}
