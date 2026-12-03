"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { Input, Select } from "@/components/ui/field";
import { OrderStatusBadge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { formatDateTime, formatPrice } from "@/lib/utils";
import type { OrderRecord, OrderStatus, OrderType } from "@/lib/types";

const STATUSES: OrderStatus[] = ["New", "Confirmed", "Completed", "Cancelled"];

function useListingTitle(listingId: string) {
  const listings = useKairosStore((s) => s.listings);
  return listings.find((l) => l.id === listingId)?.title ?? "Unknown listing";
}

function OrderRow({ order, onOpen }: { order: OrderRecord; onOpen: () => void }) {
  const title = useListingTitle(order.listingId);
  const updateOrderStatus = useKairosStore((s) => s.updateOrderStatus);

  return (
    <tr className="border-t border-hairline">
      <td className="px-5 py-4 font-mono text-xs text-ink-muted">{order.reference}</td>
      <td className="px-5 py-4">
        <p className="font-medium">{order.clientName}</p>
        <p className="text-xs text-ink-muted">{order.clientEmail}</p>
      </td>
      <td className="px-5 py-4 text-sm">{title}</td>
      <td className="px-5 py-4 text-sm">{order.type}</td>
      <td className="px-5 py-4 text-xs text-ink-muted">{formatDateTime(order.scheduledDate)}</td>
      <td className="px-5 py-4">
        <Select
          value={order.status}
          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
          className="w-36 py-1.5 text-xs"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </td>
      <td className="px-5 py-4 text-right">
        <button onClick={onOpen} className="text-xs font-medium text-ink hover:text-accent">
          View details
        </button>
      </td>
    </tr>
  );
}

export function OrdersTab() {
  const orders = useKairosStore((s) => s.orders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "All">("All");
  const [type, setType] = useState<OrderType | "All">("All");
  const [active, setActive] = useState<OrderRecord | null>(null);
  const activeListingTitle = useListingTitle(active?.listingId ?? "");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchQuery =
        query.trim() === "" ||
        o.clientName.toLowerCase().includes(query.toLowerCase()) ||
        o.reference.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === "All" || o.status === status;
      const matchType = type === "All" || o.type === type;
      return matchQuery && matchStatus && matchType;
    });
  }, [orders, query, status, type]);

  return (
    <div>
      <h2 className="font-display text-2xl">Orders &amp; Bookings</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Every viewing, reservation, and offer submitted from the public site.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <Input
            placeholder="Search by client or reference..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | "All")} className="sm:w-44">
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select value={type} onChange={(e) => setType(e.target.value as OrderType | "All")} className="sm:w-48">
          <option value="All">All types</option>
          <option value="Viewing">Viewing</option>
          <option value="Reservation Order">Reservation Order</option>
          <option value="Offer/Inquiry">Offer/Inquiry</option>
        </Select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-hairline">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-surface-3 text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-5 py-3">Order ID</th>
              <th className="px-5 py-3">Client</th>
              <th className="px-5 py-3">Property</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Scheduled</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">&nbsp;</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <OrderRow key={order.id} order={order} onOpen={() => setActive(order)} />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-ink-muted">
                  No orders match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Drawer open={!!active} onClose={() => setActive(null)} title="Order details">
        {active && (
          <div className="space-y-5 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wide text-ink-faint">Reference</p>
              <p className="font-mono text-base">{active.reference}</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wide text-ink-faint">Status</p>
              <OrderStatusBadge status={active.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-xl border border-hairline bg-surface-3 p-4">
              <div>
                <p className="text-xs text-ink-faint">Client</p>
                <p className="mt-1 font-medium">{active.clientName}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Type</p>
                <p className="mt-1 font-medium">{active.type}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Email</p>
                <p className="mt-1 font-medium">{active.clientEmail}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Phone</p>
                <p className="mt-1 font-medium">{active.clientPhone}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Property</p>
                <p className="mt-1 font-medium">{activeListingTitle}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Scheduled</p>
                <p className="mt-1 font-medium">{formatDateTime(active.scheduledDate)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Amount</p>
                <p className="mt-1 font-medium">{formatPrice(active.amount)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Submitted</p>
                <p className="mt-1 font-medium">{formatDateTime(active.createdAt)}</p>
              </div>
            </div>
            {active.notes && (
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-faint">Notes</p>
                <p className="mt-1 text-ink-muted">{active.notes}</p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
