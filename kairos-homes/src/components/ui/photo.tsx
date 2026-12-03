"use client";

import { useState } from "react";
import { ArchArt } from "@/components/illustrations/arch-art";
import { RoomArt } from "@/components/illustrations/room-art";
import type { ArtVariant, RoomKey } from "@/lib/types";

/**
 * Real-photo infrastructure with a zero-config fallback to the original
 * hand-drawn SVG illustrations.
 *
 * Resolution order for the image shown:
 *   1. An explicit URL, if one was supplied (e.g. pasted into the
 *      dashboard's "Image URL" field on a listing).
 *   2. A conventional local path under /public/images/... -- if a file
 *      exists there, it's used automatically, no code or data changes
 *      needed; if it 404s, onError swaps back to the illustration.
 *   3. The illustration (ArchArt / RoomArt), guaranteed to always render.
 *
 * A plain <img> is used instead of next/image so a pasted external URL
 * never needs to be allow-listed in next.config.ts, and a missing
 * conventional file fails soft (no build or runtime error) instead of
 * breaking the page. Every call site already renders inside a sized,
 * positioned ("relative") ancestor, so "absolute inset-0 object-cover"
 * fills it correctly.
 */
function PhotoOrArt({
  src,
  fallback,
  alt,
  className,
  priority,
}: {
  src?: string;
  fallback: React.ReactNode;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) return <>{fallback}</>;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover ${className ?? ""}`}
    />
  );
}

export function ListingPhoto({
  src,
  slug,
  art,
  alt,
  className,
  priority,
}: {
  src?: string;
  slug: string;
  art: ArtVariant;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <PhotoOrArt
      src={src || `/images/listings/${slug}/cover.jpg`}
      fallback={<ArchArt variant={art} className={className} />}
      alt={alt}
      className={className}
      priority={priority}
    />
  );
}

export function RoomPhoto({
  src,
  slug,
  room,
  art,
  alt,
  className,
  priority,
}: {
  src?: string;
  slug: string;
  room: RoomKey;
  art: ArtVariant;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <PhotoOrArt
      src={src || `/images/listings/${slug}/rooms/${room}.jpg`}
      fallback={<RoomArt room={room} art={art} className={className} />}
      alt={alt}
      className={className}
      priority={priority}
    />
  );
}

export function HeroPhoto({
  src,
  alt,
  className,
  priority,
}: {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <PhotoOrArt
      src={src || "/images/hero.jpg"}
      fallback={<ArchArt variant="villa-dusk" className={className} />}
      alt={alt}
      className={className}
      priority={priority}
    />
  );
}
