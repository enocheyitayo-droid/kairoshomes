"use client";

import { Building2, ClipboardList, Wallet, Clock3 } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import type { BookingRow } from "@/lib/paga/bookings";

export function KpiCards({ bookings }: { bookings: BookingRow[] }) {
  const listings = useKairosStore((s) => s.listings);
  const orders = useKairosStore((s) => s.orders);
  const payments = useKairosStore((s) => s.payments);

  const totalListings = listings.length;

  const activeOrders =
    orders.filter((o) => o.status === "New" || o.status === "Confirmed").length +
    bookings.filter((b) => b.order_status === "New" || b.order_status === "Confirmed").length;

  const pendingInquiries =
    orders.filter((o) => o.status === "New").length +
    bookings.filter((b) => b.order_status === "New").length;

  const demoRevenue = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  // Money that actually moved through Paga, net of anything marked refunded.
  const liveRevenue = bookings
    .filter((b) => b.status === "paid" && !b.refunded_at)
    .reduce((sum, b) => sum + b.amount, 0);

  const cards = [
    { label: "Total Listings", value: formatCount(totalListings), icon: Building2, note: undefined },
    {
      label: "Active Orders / Bookings",
      value: formatCount(activeOrders),
      icon: ClipboardList,
      note: undefined,
    },
    {
      label: "Revenue Collected",
      value: formatPrice(demoRevenue + liveRevenue),
      icon: Wallet,
      // Spelled out because the headline figure mixes seeded demo rows with
      // real Paga income, and those are not the same kind of number.
      note: `${formatPrice(liveRevenue)} via Paga`,
    },
    {
      label: "Pending Inquiries",
      value: formatCount(pendingInquiries),
      icon: Clock3,
      note: undefined,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-hairline bg-surface-2 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              {card.label}
            </span>
            <card.icon className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-3 font-display text-3xl">{card.value}</p>
          {card.note && <p className="mt-1 text-xs text-ink-faint">{card.note}</p>}
        </div>
      ))}
    </div>
  );
}

function formatCount(value: number): string {
  return String(value);
}
