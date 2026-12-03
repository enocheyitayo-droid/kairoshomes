"use client";

import Link from "next/link";
import { useKairosStore } from "@/lib/store";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ListingPhoto } from "@/components/ui/photo";
import { Gallery } from "./gallery";
import { AmenitiesGrid } from "./amenities-grid";
import { LocationCard } from "./location-card";
import { SummaryCard } from "./summary-card";
import { BottomCallout } from "./bottom-callout";
import { formatPrice } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";

export function PropertyDetailClient({ slug }: { slug: string }) {
  const listing = useKairosStore((s) => s.listings.find((l) => l.slug === slug));

  if (!listing) {
    return (
      <Container className="py-32 text-center">
        <h1 className="font-display text-3xl">We couldn&rsquo;t find that listing.</h1>
        <p className="mt-3 text-ink-muted">
          It may have been sold, removed, or the link is out of date.
        </p>
        <ButtonLink href="/listings" className="mt-8">
          Back to all listings
        </ButtonLink>
      </Container>
    );
  }

  return (
    <div>
      <section className="relative isolate h-[70vh] min-h-[480px] overflow-hidden">
        <ListingPhoto
          src={listing.image}
          slug={listing.slug}
          art={listing.art}
          alt={listing.title}
          className="h-full w-full"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/10 to-transparent" />
        <Container className="absolute inset-x-0 bottom-0 pb-12">
          {listing.badge && (
            <span className="mb-4 inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-ink">
              {listing.badge}
            </span>
          )}
          <h1 className="font-display text-4xl tracking-tight sm:text-6xl">{listing.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-ink-muted">
            <span>{listing.location}</span>
            <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-xs text-white backdrop-blur">
              {listing.propertyType} · {listing.listingType}
            </span>
            <span className="hidden sm:inline">&middot;</span>
            <span className="font-display text-xl text-accent sm:hidden">
              {formatPrice(listing.price)}
              {listing.listingType === "For Rent" && <span className="text-xs text-ink-faint">/yr</span>}
              {listing.listingType === "Short Let" && <span className="text-xs text-ink-faint">/night</span>}
            </span>
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-16 py-16 lg:grid-cols-[1.6fr_1fr] lg:py-24">
        <div className="space-y-16">
          <Reveal>
            <h2 className="font-display text-2xl">About this property</h2>
            <p className="mt-4 leading-relaxed text-ink-muted">{listing.description}</p>
          </Reveal>

          <Reveal>
            <AmenitiesGrid amenities={listing.amenities} />
          </Reveal>

          <Reveal>
            <LocationCard location={listing.location} highlights={listing.neighborhood} />
          </Reveal>

          <Reveal>
            <Gallery rooms={listing.rooms} art={listing.art} slug={listing.slug} photos={listing.photos} />
          </Reveal>
        </div>

        <div>
          <SummaryCard listing={listing} />
        </div>
      </Container>

      <Container>
        <BottomCallout listing={listing} />
      </Container>

      <Container className="py-16 text-center">
        <Link href="/listings" className="text-sm text-ink-muted hover:text-ink">
          &larr; Back to all listings
        </Link>
      </Container>
    </div>
  );
}
