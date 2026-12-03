"use client";

import { useKairosStore } from "@/lib/store";
import { Container } from "@/components/ui/container";
import { ArchArt } from "@/components/illustrations/arch-art";
import { Reveal } from "@/components/ui/reveal";
import { JournalCard } from "./journal-card";
import { formatDate } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";

export function JournalArticleClient({ slug }: { slug: string }) {
  const journal = useKairosStore((s) => s.journal);
  const post = journal.find((p) => p.slug === slug);

  if (!post) {
    return (
      <Container className="py-32 text-center">
        <h1 className="font-display text-3xl">We couldn&rsquo;t find that article.</h1>
        <ButtonLink href="/journal" className="mt-8">
          Back to the journal
        </ButtonLink>
      </Container>
    );
  }

  const related = journal.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article>
      <section className="relative isolate flex h-[56vh] min-h-[380px] items-end overflow-hidden">
        <ArchArt variant={post.art} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
        <Container className="absolute inset-x-0 bottom-0 pb-12">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-ink">
            {post.category}
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-3xl leading-tight tracking-tight sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-sm text-ink-muted">
            {formatDate(post.date)} &middot; {post.readMinutes} min read
          </p>
        </Container>
      </section>

      <Container className="py-16 lg:py-20">
        <Reveal className="mx-auto max-w-2xl space-y-6 font-display text-lg leading-relaxed text-ink">
          {post.body.map((paragraph, i) => (
            <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:text-accent first-letter:leading-[0.8]" : ""}>
              {paragraph}
            </p>
          ))}
        </Reveal>
      </Container>

      <Container className="border-t border-hairline py-16 lg:py-20">
        <h2 className="font-display text-2xl">Keep reading</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p, i) => (
            <JournalCard key={p.id} post={p} index={i} />
          ))}
        </div>
      </Container>
    </article>
  );
}
