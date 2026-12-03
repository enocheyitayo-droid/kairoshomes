"use client";

import { useKairosStore } from "@/lib/store";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { ListingCard } from "@/components/listings/listing-card";

export function FeaturedListings() {
  const listings = useKairosStore((s) => s.listings);
  const featured = listings.filter((l) => l.featured).slice(0, 3);

  return (
    <section className="py-28 lg:py-36">
      <Container>
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-accent">
              Showcase
            </span>
            <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
              Featured Listings
            </h2>
          </div>
          <ButtonLink href="/listings" variant="outline">
            View all listings
          </ButtonLink>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((listing, i) => (
            <ListingCard key={listing.id} listing={listing} index={i} />
          ))}
        </div>
      </Container>
    </section>
  );
}
