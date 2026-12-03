"use client";

import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { JournalCard } from "@/components/journal/journal-card";
import { ButtonLink } from "@/components/ui/button";
import { useMemo } from "react";
import { useKairosStore } from "@/lib/store";

export function JournalHighlights() {
  const journal = useKairosStore((state) => state.journal);
  const posts = useMemo(() => journal.slice(0, 3), [journal]);

  return (
    <section className="border-y border-hairline bg-surface-2/50 py-24 lg:py-32">
      <Container>
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              The Kairos Journal
            </span>
            <h2 className="mt-4 max-w-xl font-display text-4xl tracking-tight sm:text-5xl">
              A little more insight for the move ahead.
            </h2>
          </div>
          <ButtonLink href="/journal" variant="outline">
            Read the journal
          </ButtonLink>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <JournalCard key={post.id} post={post} index={index} />
          ))}
        </div>
      </Container>
    </section>
  );
}
