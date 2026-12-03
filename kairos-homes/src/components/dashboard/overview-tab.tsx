"use client";

import { KpiCards } from "./kpi-cards";
import { useKairosStore } from "@/lib/store";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatPrice } from "@/lib/utils";
import type { DashboardTab } from "./types";

export function OverviewTab({ onNavigate }: { onNavigate: (tab: DashboardTab) => void }) {
  const orders = useKairosStore((s) => s.orders).slice(0, 5);
  const payments = useKairosStore((s) => s.payments).slice(0, 5);
  const listings = useKairosStore((s) => s.listings);

  function listingTitle(id: string) {
    return listings.find((l) => l.id === id)?.title ?? "Unknown listing";
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-display text-2xl">Overview</h2>
        <p className="mt-1 text-sm text-ink-muted">A quick pulse on the business today.</p>
      </div>

      <KpiCards />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-hairline bg-surface-2 p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg">Recent orders &amp; bookings</h3>
            <button
              onClick={() => onNavigate("orders")}
              className="text-xs font-medium text-accent hover:underline"
            >
              View all
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{o.clientName}</p>
                  <p className="text-xs text-ink-muted">
                    {listingTitle(o.listingId)} &middot; {o.type}
                  </p>
                </div>
                <OrderStatusBadge status={o.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-hairline bg-surface-2 p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg">Recent payments</h3>
            <button
              onClick={() => onNavigate("payments")}
              className="text-xs font-medium text-accent hover:underline"
            >
              View all
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{p.clientName}</p>
                  <p className="text-xs text-ink-muted">
                    {p.method} &middot; {formatDateTime(p.date)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatPrice(p.amount)}</p>
                  <PaymentStatusBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
