"use client";

import { Suspense, useMemo, useState } from "react";
import { useKairosStore } from "@/lib/store";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ListingCard } from "@/components/listings/listing-card";
import { ListingFilters, type Filters } from "@/components/listings/listing-filters";
import { PaymentStatusBanner } from "@/components/booking/payment-status-banner";

export default function ListingsPage() {
  const listings = useKairosStore((s) => s.listings);
  const [filters, setFilters] = useState<Filters>({
    query: "",
    status: "All",
    beds: "Any",
    sort: "newest",
  });

  const filtered = useMemo(() => {
    let result = listings.filter((l) => {
      const matchesQuery =
        filters.query.trim() === "" ||
        l.title.toLowerCase().includes(filters.query.toLowerCase()) ||
        l.location.toLowerCase().includes(filters.query.toLowerCase());
      const matchesStatus = filters.status === "All" || l.status === filters.status;
      const matchesBeds = filters.beds === "Any" || l.beds >= filters.beds;
      return matchesQuery && matchesStatus && matchesBeds;
    });

    result = [...result].sort((a, b) => {
      switch (filters.sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "popular":
          return b.likes - a.likes;
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [listings, filters]);

  return (
    <div className="py-16 lg:py-20">
      <Container>
        {/* Reads ?payment= from the Paga return redirect. Suspense-wrapped
            because useSearchParams opts the subtree out of static rendering. */}
        <Suspense fallback={null}>
          <PaymentStatusBanner />
        </Suspense>

        <Reveal className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            All Listings
          </span>
          <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
            Every home, handpicked.
          </h1>
          <p className="mt-4 text-ink-muted">
            Search, filter, and sort the full collection of Kairos Homes
            listings &mdash; updated the moment they change in the dashboard.
          </p>
        </Reveal>

        <div className="mt-10">
          <ListingFilters filters={filters} onChange={setFilters} />
        </div>

        {filtered.length === 0 ? (
          <p className="mt-20 text-center text-ink-muted">
            No listings match those filters yet. Try widening your search.
          </p>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((listing, i) => (
              <ListingCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
