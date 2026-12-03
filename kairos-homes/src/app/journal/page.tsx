"use client";

import { useKairosStore } from "@/lib/store";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { JournalCard } from "@/components/journal/journal-card";

export default function JournalPage() {
  const journal = useKairosStore((s) => s.journal);

  return (
    <div className="py-16 lg:py-20">
      <Container>
        <Reveal className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            The Journal
          </span>
          <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
            Notes from the field.
          </h1>
          <p className="mt-4 text-ink-muted">
            Strategy, psychology, and the occasional etiquette lesson &mdash;
            everything I&rsquo;ve learned from years of open houses and closing
            tables.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {journal.map((post, i) => (
            <JournalCard key={post.id} post={post} index={i} />
          ))}
        </div>
      </Container>
    </div>
  );
}
