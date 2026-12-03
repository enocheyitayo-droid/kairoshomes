"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { Input, Select } from "@/components/ui/field";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { SourceTag } from "@/components/dashboard/source-tag";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { updateBookingOrderStatusAction } from "@/lib/paga/actions";
import {
  bookingToOrder,
  orderRecordToOrder,
  byNewest,
  type DashboardOrder,
} from "@/components/dashboard/booking-view";
import type { BookingRow } from "@/lib/paga/bookings";
import type { OrderStatus, OrderType } from "@/lib/types";

const STATUSES: OrderStatus[] = ["New", "Confirmed", "Completed", "Cancelled"];

function OrderRow({
  order,
  listingTitle,
  onOpen,
  onStatusChange,
  saving,
}: {
  order: DashboardOrder;
  listingTitle: string;
  onOpen: () => void;
  onStatusChange: (status: OrderStatus) => void;
  saving: boolean;
}) {
  return (
    <tr className="border-t border-hairline">
      <td className="px-5 py-4">
        <p className="font-mono text-xs text-ink-muted">{order.reference}</p>
        <SourceTag source={order.source} className="mt-1" />
      </td>
      <td className="px-5 py-4">
        <p className="font-medium">{order.clientName}</p>
        <p className="text-xs text-ink-muted">{order.clientEmail}</p>
      </td>
      <td className="px-5 py-4 text-sm">{listingTitle}</td>
      <td className="px-5 py-4 text-sm">{order.type}</td>
      <td className="px-5 py-4">
        {order.paymentStatus ? (
          <PaymentStatusBadge status={order.paymentStatus} />
        ) : (
          <span className="text-xs text-ink-faint">&mdash;</span>
        )}
      </td>
      <td className="px-5 py-4 text-xs text-ink-muted">{formatDateTime(order.scheduledDate)}</td>
      <td className="px-5 py-4">
        <Select
          value={order.status}
          disabled={saving}
          onChange={(e) => onStatusChange(e.target.value as OrderStatus)}
          className="w-36 py-1.5 text-xs disabled:opacity-50"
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

/**
 * The same order as a stacked card, for screens too narrow for the table.
 * A table of eight columns can only be read on a phone by scrolling sideways,
 * which hides the column headers that give the numbers meaning; a card keeps
 * every value next to its own label.
 */
function OrderCard({
  order,
  listingTitle,
  onOpen,
  onStatusChange,
  saving,
}: {
  order: DashboardOrder;
  listingTitle: string;
  onOpen: () => void;
  onStatusChange: (status: OrderStatus) => void;
  saving: boolean;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{order.clientName}</p>
          <p className="truncate text-xs text-ink-muted">{order.clientEmail}</p>
        </div>
        <SourceTag source={order.source} className="shrink-0" />
      </div>

      <p className="mt-3 break-all font-mono text-[11px] text-ink-faint">{order.reference}</p>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-wide text-ink-faint">Property</dt>
          <dd className="mt-0.5 truncate">{listingTitle}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-wide text-ink-faint">Type</dt>
          <dd className="mt-0.5 truncate">{order.type}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-wide text-ink-faint">Scheduled</dt>
          <dd className="mt-0.5 text-xs text-ink-muted">{formatDateTime(order.scheduledDate)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] uppercase tracking-wide text-ink-faint">Payment</dt>
          <dd className="mt-0.5">
            {order.paymentStatus ? (
              <PaymentStatusBadge status={order.paymentStatus} />
            ) : (
              <span className="text-xs text-ink-faint">&mdash;</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center gap-3">
        <Select
          aria-label="Order status"
          value={order.status}
          disabled={saving}
          onChange={(e) => onStatusChange(e.target.value as OrderStatus)}
          className="flex-1 py-2 text-xs disabled:opacity-50"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <button
          onClick={onOpen}
          className="shrink-0 rounded-xl border border-hairline px-3 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent"
        >
          Details
        </button>
      </div>
    </div>
  );
}

export function OrdersTab({ bookings }: { bookings: BookingRow[] }) {
  const storeOrders = useKairosStore((s) => s.orders);
  const listings = useKairosStore((s) => s.listings);
  const updateOrderStatus = useKairosStore((s) => s.updateOrderStatus);

  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "All">("All");
  const [type, setType] = useState<OrderType | "All">("All");
  const [source, setSource] = useState<"All" | "live" | "demo">("All");
  const [active, setActive] = useState<DashboardOrder | null>(null);

  // Real bookings first, then the seeded demo rows, each newest first.
  const rows = useMemo(() => {
    const live = bookings.map(bookingToOrder).sort(byNewest);
    const demo = storeOrders.map(orderRecordToOrder).sort(byNewest);
    return [...live, ...demo];
  }, [bookings, storeOrders]);

  function titleFor(order: DashboardOrder) {
    return (
      listings.find((l) => l.id === order.listingId)?.title ??
      order.listingTitle ??
      "Unknown listing"
    );
  }

  const filtered = useMemo(() => {
    return rows.filter((o) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        q === "" ||
        o.clientName.toLowerCase().includes(q) ||
        o.reference.toLowerCase().includes(q);
      const matchStatus = status === "All" || o.status === status;
      const matchType = type === "All" || o.type === type;
      const matchSource = source === "All" || o.source === source;
      return matchQuery && matchStatus && matchType && matchSource;
    });
  }, [rows, query, status, type, source]);

  function handleStatusChange(order: DashboardOrder, next: OrderStatus) {
    setError(null);

    if (order.source === "demo") {
      updateOrderStatus(order.key, next);
      return;
    }

    // Live rows are owned by the database, so the change goes through a
    // Server Action and the page is refreshed from the source of truth
    // rather than guessed at locally.
    setSavingKey(order.key);
    startTransition(async () => {
      const result = await updateBookingOrderStatusAction(order.reference, next);
      setSavingKey(null);
      if (!result.ok) {
        setError(result.error ?? "Could not save that change.");
        return;
      }
      router.refresh();
    });
  }

  const liveCount = bookings.length;

  return (
    <div>
      <h2 className="font-display text-2xl">Orders &amp; Bookings</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Every viewing, reservation, and offer submitted from the public site.
        {liveCount > 0 && (
          <>
            {" "}
            <span className="text-ink">
              {liveCount} real {liveCount === 1 ? "booking" : "bookings"}
            </span>{" "}
            paid through Paga.
          </>
        )}
      </p>

      {error && (
        <p className="mt-4 rounded-xl border border-hairline bg-surface-3 p-3 text-xs text-ink">
          {error}
        </p>
      )}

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
        <Select
          value={source}
          onChange={(e) => setSource(e.target.value as "All" | "live" | "demo")}
          className="sm:w-36"
        >
          <option value="All">All sources</option>
          <option value="live">Live only</option>
          <option value="demo">Demo only</option>
        </Select>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus | "All")}
          className="sm:w-44"
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select
          value={type}
          onChange={(e) => setType(e.target.value as OrderType | "All")}
          className="sm:w-48"
        >
          <option value="All">All types</option>
          <option value="Viewing">Viewing</option>
          <option value="Reservation Order">Reservation Order</option>
          <option value="Offer/Inquiry">Offer/Inquiry</option>
        </Select>
      </div>

      {/* Cards on phones and small tablets, the full table from lg up. */}
      <div className="mt-6 space-y-3 lg:hidden">
        {filtered.map((order) => (
          <OrderCard
            key={`${order.source}:${order.key}`}
            order={order}
            listingTitle={titleFor(order)}
            saving={pending && savingKey === order.key}
            onStatusChange={(next) => handleStatusChange(order, next)}
            onOpen={() => setActive(order)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-hairline bg-surface-2 px-5 py-10 text-center text-sm text-ink-muted">
            No orders match those filters.
          </p>
        )}
      </div>

      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-hairline lg:block">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-surface-3 text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-5 py-3">Order ID</th>
              <th className="px-5 py-3">Client</th>
              <th className="px-5 py-3">Property</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Scheduled</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">&nbsp;</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <OrderRow
                key={`${order.source}:${order.key}`}
                order={order}
                listingTitle={titleFor(order)}
                saving={pending && savingKey === order.key}
                onStatusChange={(next) => handleStatusChange(order, next)}
                onOpen={() => setActive(order)}
              />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-ink-muted">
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
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-faint">Reference</p>
                <p className="font-mono text-base">{active.reference}</p>
              </div>
              <SourceTag source={active.source} />
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wide text-ink-faint">Status</p>
              <OrderStatusBadge status={active.status} />
            </div>
            {active.paymentStatus && (
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wide text-ink-faint">Payment</p>
                <PaymentStatusBadge status={active.paymentStatus} />
              </div>
            )}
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
                <p className="mt-1 font-medium break-all">{active.clientEmail}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Phone</p>
                <p className="mt-1 font-medium">{active.clientPhone}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Property</p>
                <p className="mt-1 font-medium">{titleFor(active)}</p>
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
