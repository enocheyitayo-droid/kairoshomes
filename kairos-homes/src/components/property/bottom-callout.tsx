"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { BookingModal } from "@/components/booking/booking-modal";
import type { Listing } from "@/lib/types";

export function BottomCallout({ listing }: { listing: Listing }) {
  const [open, setOpen] = useState(false);

  return (
    <Reveal className="mx-auto mt-20 max-w-4xl rounded-[2rem] border border-hairline bg-surface-2 px-8 py-14 text-center">
      <h3 className="font-display text-3xl sm:text-4xl">Want to see it in person?</h3>
      <p className="mx-auto mt-3 max-w-md text-ink-muted">
        Schedule a private walkthrough of {listing.title}, or call directly to
        talk through the details first.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Button size="lg" onClick={() => setOpen(true)}>
          Schedule a viewing
        </Button>
        <Button size="lg" variant="secondary">
          <Phone className="h-4 w-4" /> Call directly
        </Button>
      </div>
      <BookingModal listing={listing} open={open} onClose={() => setOpen(false)} />
    </Reveal>
  );
}
