"use client";

import { Building2, ClipboardList, Wallet, Clock3 } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { formatPriceCompact } from "@/lib/utils";

export function KpiCards() {
  const listings = useKairosStore((s) => s.listings);
  const orders = useKairosStore((s) => s.orders);
  const payments = useKairosStore((s) => s.payments);

  const totalListings = listings.length;
  const activeOrders = orders.filter((o) => o.status === "New" || o.status === "Confirmed").length;
  const totalRevenue = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingInquiries = orders.filter((o) => o.status === "New").length;

  const cards = [
    { label: "Total Listings", value: totalListings, icon: Building2 },
    { label: "Active Orders / Bookings", value: activeOrders, icon: ClipboardList },
    { label: "Revenue Collected", value: formatPriceCompact(totalRevenue), icon: Wallet },
    { label: "Pending Inquiries", value: pendingInquiries, icon: Clock3 },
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
        </div>
      ))}
    </div>
  );
}
