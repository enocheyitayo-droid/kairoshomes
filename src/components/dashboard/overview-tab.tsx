"use client";

import { KpiCards } from "./kpi-cards";
import { useKairosStore } from "@/lib/store";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatPrice } from "@/lib/utils";
import type { DashboardTab } from "./types";
import type { BookingRow } from "@/lib/paga/bookings";
import { SourceTag } from "./source-tag";
import {
  bookingToOrder,
  bookingToPayment,
  orderRecordToOrder,
  paymentRecordToPayment,
  byNewest,
  type DashboardPayment,
} from "./booking-view";

export function OverviewTab({
  onNavigate,
  bookings,
}: {
  onNavigate: (tab: DashboardTab) => void;
  bookings: BookingRow[];
}) {
  const storeOrders = useKairosStore((s) => s.orders);
  const storePayments = useKairosStore((s) => s.payments);
  const listings = useKairosStore((s) => s.listings);

  // Real bookings lead, so a payment that just came in is the first thing
  // seen rather than being buried under seeded demo rows.
  const orders = [
    ...bookings.map(bookingToOrder).sort(byNewest),
    ...storeOrders.map(orderRecordToOrder).sort(byNewest),
  ].slice(0, 5);

  const payments = [
    ...bookings
      .map(bookingToPayment)
      .filter((p): p is DashboardPayment => p !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    ...storePayments.map(paymentRecordToPayment),
  ].slice(0, 5);

  function listingTitle(id: string, fallback?: string) {
    return listings.find((l) => l.id === id)?.title ?? fallback ?? "Unknown listing";
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-display text-2xl">Overview</h2>
        <p className="mt-1 text-sm text-ink-muted">A quick pulse on the business today.</p>
      </div>

      <KpiCards bookings={bookings} />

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
              <div
                key={`${o.source}:${o.key}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium">
                    <span className="truncate">{o.clientName}</span>
                    {o.source === "live" && <SourceTag source="live" />}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {listingTitle(o.listingId, o.listingTitle)} &middot; {o.type}
                  </p>
                </div>
                <OrderStatusBadge status={o.status} />
              </div>
            ))}
            {orders.length === 0 && (
              <p className="text-sm text-ink-muted">No orders yet.</p>
            )}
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
              <div
                key={`${p.source}:${p.key}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium">
                    <span className="truncate">{p.clientName}</span>
                    {p.source === "live" && <SourceTag source="live" />}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {p.method} &middot; {formatDateTime(p.date)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-medium">{formatPrice(p.amount)}</p>
                  <PaymentStatusBadge status={p.status} />
                </div>
              </div>
            ))}
            {payments.length === 0 && (
              <p className="text-sm text-ink-muted">No payments yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
