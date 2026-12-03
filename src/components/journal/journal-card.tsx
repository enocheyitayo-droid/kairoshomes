"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArchArt } from "@/components/illustrations/arch-art";
import { useRevealInView } from "@/components/ui/reveal";
import { formatDate } from "@/lib/utils";
import type { JournalPost } from "@/lib/types";

export function JournalCard({ post, index = 0 }: { post: JournalPost; index?: number }) {
  const { ref, show } = useRevealInView(0.1);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, delay: index * 0.05 }}
    >
      <Link href={`/journal/${post.slug}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-hairline">
          <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
            <ArchArt variant={post.art} className="h-full w-full" />
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
            {post.category}
          </span>
        </div>
        <p className="mt-4 text-xs uppercase tracking-wide text-ink-faint">
          {formatDate(post.date)} &middot; {post.readMinutes} min read
        </p>
        <h3 className="mt-2 font-display text-xl leading-snug group-hover:text-accent transition-colors">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{post.excerpt}</p>
      </Link>
    </motion.div>
  );
}
