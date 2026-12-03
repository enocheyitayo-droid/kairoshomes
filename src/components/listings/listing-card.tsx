"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, BedDouble, Bath, Ruler } from "lucide-react";
import { ListingPhoto } from "@/components/ui/photo";
import { ListingStatusBadge } from "@/components/ui/badge";
import { useRevealInView } from "@/components/ui/reveal";
import { formatCompactNumber, formatPriceCompact } from "@/lib/utils";
import type { Listing } from "@/lib/types";

export function ListingCard({ listing, index = 0 }: { listing: Listing; index?: number }) {
  const { ref, show } = useRevealInView(0.1);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] as const }}
      whileHover={{ y: -6 }}
      className="group"
    >
      <Link href={`/listings/${listing.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-hairline">
          <div className="relative h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <ListingPhoto
              src={listing.image}
              slug={listing.slug}
              art={listing.art}
              alt={listing.title}
              className="h-full w-full"
            />
          </div>
          {listing.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent-ink">
              {listing.badge}
            </span>
          )}
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs text-white backdrop-blur">
            <Heart className="h-3 w-3" /> {formatCompactNumber(listing.likes)}
          </span>
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            <ListingStatusBadge status={listing.status} />
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              {listing.propertyType} · {listing.listingType}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-xl group-hover:text-accent transition-colors">
              {listing.title}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">{listing.location}</p>
          </div>
          <p className="shrink-0 font-display text-lg text-accent">
            {formatPriceCompact(listing.price)}
            {listing.listingType === "For Rent" && <span className="text-xs text-ink-faint">/yr</span>}
            {listing.listingType === "Short Let" && <span className="text-xs text-ink-faint">/night</span>}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-4 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5" /> {listing.beds} bd
          </span>
          <span className="inline-flex items-center gap-1">
            <Bath className="h-3.5 w-3.5" /> {listing.baths} ba
          </span>
          <span className="inline-flex items-center gap-1">
            <Ruler className="h-3.5 w-3.5" /> {listing.sqft.toLocaleString()} sqft
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
