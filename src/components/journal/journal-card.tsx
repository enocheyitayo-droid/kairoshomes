"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { formatDate } from "@/lib/utils";
import type { JournalPost } from "@/lib/types";

const JOURNAL_IMAGES: Record<string, string> = {
  "loft-twilight": "/images/marina.jpg",
  "estate-amber": "/images/aldridge.jpg",
  "villa-dusk": "/images/pinecrest.jpg",
  "coastal-glow": "/images/hero-home.jpg",
  "skyline-wire": "/images/hero-home.jpg",
};

export function JournalCard({ post, index = 0 }: { post: JournalPost; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: index * 0.05 }}
    >
      <Link href={`/journal/${post.slug}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-hairline">
          <div
            role="img"
            aria-label="Modern home"
            className="h-full w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.04]"
            style={{ backgroundImage: `url('${JOURNAL_IMAGES[post.art]}')` }}
          />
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
