"use client";

import { useState } from "react";
import { BedDouble, Bath, Ruler, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Listing } from "@/lib/types";
import { BookingModal } from "@/components/booking/booking-modal";

export function SummaryCard({ listing }: { listing: Listing }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="sticky top-28 rounded-2xl border border-hairline bg-surface-2 p-6">
      <p className="font-display text-3xl text-accent">
        {formatPrice(listing.price)}
        {listing.listingType === "For Rent" && <span className="text-sm text-ink-faint"> /yr</span>}
        {listing.listingType === "Short Let" && <span className="text-sm text-ink-faint"> /night</span>}
      </p>
      <p className="mt-1 text-xs uppercase tracking-wide text-ink-faint">
        {listing.propertyType} · {listing.listingType}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-center gap-2 text-ink-muted">
          <BedDouble className="h-4 w-4" /> {listing.beds} Bedrooms
        </div>
        <div className="flex items-center gap-2 text-ink-muted">
          <Bath className="h-4 w-4" /> {listing.baths} Bathrooms
        </div>
        <div className="flex items-center gap-2 text-ink-muted">
          <Ruler className="h-4 w-4" /> {listing.sqft.toLocaleString()} sqft
        </div>
        <div className="flex items-center gap-2 text-ink-muted">
          <Tag className="h-4 w-4" /> {listing.status}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <Button className="w-full" size="lg" onClick={() => setOpen(true)}>
          Inquire
        </Button>
        <Button className="w-full" size="lg" variant="secondary" onClick={() => setOpen(true)}>
          Book Viewing / Reserve
        </Button>
      </div>

      <BookingModal listing={listing} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
