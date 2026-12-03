"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Download } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { SourceTag } from "@/components/dashboard/source-tag";
import { downloadCSV, formatDateTime, formatPrice } from "@/lib/utils";
import { refundBookingAction } from "@/lib/paga/actions";
import {
  bookingToPayment,
  paymentRecordToPayment,
  type DashboardPayment,
} from "@/components/dashboard/booking-view";
import type { BookingRow } from "@/lib/paga/bookings";
import type { PaymentStatus } from "@/lib/types";

const STATUSES: PaymentStatus[] = ["Pending", "Paid", "Refunded"];

/**
 * A payment as a stacked card, for screens narrower than the table's 900px.
 * Same reasoning as the orders tab: a label beside every value beats a
 * sideways scroll that hides the column headers.
 */
function PaymentCard({
  payment,
  listingTitle,
  onInspect,
}: {
  payment: DashboardPayment;
  listingTitle: string;
  onInspect: () => void;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{payment.clientName}</p>
          <p className="truncate text-xs text-ink-muted">{listingTitle}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-lg">{formatPrice(payment.amount)}</p>
          <PaymentStatusBadge status={payment.status} />
        </div>
      </div>

      <p className="mt-3 break-all font-mono text-[11px] text-ink-faint">
        {payment.transactionId}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
        <span>{payment.method}</span>
        <span>{formatDateTime(payment.date)}</span>
        <SourceTag source={payment.source} />
      </div>

      <button
        onClick={onInspect}
        className="mt-4 w-full rounded-xl border border-hairline px-3 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent"
      >
        Inspect
      </button>
    </div>
  );
}

export function PaymentsTab({ bookings }: { bookings: BookingRow[] }) {
  const storePayments = useKairosStore((s) => s.payments);
  const listings = useKairosStore((s) => s.listings);
  const updatePaymentStatus = useKairosStore((s) => s.updatePaymentStatus);

  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PaymentStatus | "All">("All");
  const [source, setSource] = useState<"All" | "live" | "demo">("All");
  const [active, setActive] = useState<DashboardPayment | null>(null);

  // Only settled bookings become payment rows — see bookingToPayment.
  const rows = useMemo(() => {
    const live = bookings
      .map(bookingToPayment)
      .filter((p): p is DashboardPayment => p !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const demo = storePayments
      .map(paymentRecordToPayment)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return [...live, ...demo];
  }, [bookings, storePayments]);

  function titleFor(p: DashboardPayment) {
    return listings.find((l) => l.id === p.listingId)?.title ?? p.listingTitle ?? "Unknown listing";
  }

  const filtered = useMemo(() => {
    return rows.filter((p) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        q === "" ||
        p.clientName.toLowerCase().includes(q) ||
        p.transactionId.toLowerCase().includes(q);
      const matchStatus = status === "All" || p.status === status;
      const matchSource = source === "All" || p.source === source;
      return matchQuery && matchStatus && matchSource;
    });
  }, [rows, query, status, source]);

  // Counted from live rows only: demo figures are placeholders, and adding
  // them to a revenue total would misreport what the business actually took.
  const liveCollected = useMemo(
    () =>
      bookings
        .filter((b) => b.status === "paid" && !b.refunded_at)
        .reduce((sum, b) => sum + b.amount, 0),
    [bookings]
  );

  function handleExport() {
    downloadCSV(
      "kairos-homes-payments.csv",
      filtered.map((p) => ({
        source: p.source,
        transaction_id: p.transactionId,
        client: p.clientName,
        property: titleFor(p),
        amount: p.amount,
        method: p.method,
        status: p.status,
        date: p.date,
        card_last4: p.cardLast4 ?? "",
      }))
    );
  }

  function handleRefund(p: DashboardPayment) {
    setError(null);

    if (p.source === "demo") {
      updatePaymentStatus(p.key, "Refunded");
      setActive({ ...p, status: "Refunded" });
      return;
    }

    startTransition(async () => {
      const result = await refundBookingAction(p.reference ?? p.transactionId);
      if (!result.ok) {
        setError(result.error ?? "Could not mark that refunded.");
        return;
      }
      setActive(null);
      router.refresh();
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Payments</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Every transaction collected through the booking &amp; checkout flow.
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
          <div className="sm:text-right">
            <p className="text-xs uppercase tracking-wide text-ink-faint">Collected via Paga</p>
            <p className="font-display text-xl">{formatPrice(liveCollected)}</p>
          </div>
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-hairline bg-surface-3 p-3 text-xs text-ink">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <Input
            placeholder="Search by client or transaction ID..."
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
          onChange={(e) => setStatus(e.target.value as PaymentStatus | "All")}
          className="sm:w-44"
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      {/* Cards on phones and small tablets, the full table from lg up. */}
      <div className="mt-6 space-y-3 lg:hidden">
        {filtered.map((p) => (
          <PaymentCard
            key={`${p.source}:${p.key}`}
            payment={p}
            listingTitle={titleFor(p)}
            onInspect={() => setActive(p)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-hairline bg-surface-2 px-5 py-10 text-center text-sm text-ink-muted">
            No payments match those filters.
          </p>
        )}
      </div>

      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-hairline lg:block">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-surface-3 text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-5 py-3">Transaction</th>
              <th className="px-5 py-3">Client</th>
              <th className="px-5 py-3">Property</th>
              <th className="px-5 py-3">Method</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3 text-right">&nbsp;</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={`${p.source}:${p.key}`} className="border-t border-hairline">
                <td className="px-5 py-4">
                  <p className="font-mono text-xs text-ink-muted">{p.transactionId}</p>
                  <SourceTag source={p.source} className="mt-1" />
                </td>
                <td className="px-5 py-4 font-medium">{p.clientName}</td>
                <td className="px-5 py-4 text-sm">{titleFor(p)}</td>
                <td className="px-5 py-4 text-sm">{p.method}</td>
                <td className="px-5 py-4 font-medium">{formatPrice(p.amount)}</td>
                <td className="px-5 py-4">
                  <PaymentStatusBadge status={p.status} />
                </td>
                <td className="px-5 py-4 text-xs text-ink-muted">{formatDateTime(p.date)}</td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => setActive(p)}
                    className="text-xs font-medium text-ink hover:text-accent"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-ink-muted">
                  No payments match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Drawer open={!!active} onClose={() => setActive(null)} title="Payment details">
        {active && (
          <div className="space-y-5 text-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-faint">Transaction ID</p>
                <p className="font-mono text-base break-all">{active.transactionId}</p>
              </div>
              <SourceTag source={active.source} />
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wide text-ink-faint">Status</p>
              <PaymentStatusBadge status={active.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-xl border border-hairline bg-surface-3 p-4">
              <div>
                <p className="text-xs text-ink-faint">Client</p>
                <p className="mt-1 font-medium">{active.clientName}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Property</p>
                <p className="mt-1 font-medium">{titleFor(active)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Method</p>
                <p className="mt-1 font-medium">{active.method}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">
                  {active.source === "live" ? "Paga status" : "Card"}
                </p>
                <p className="mt-1 font-medium">
                  {active.source === "live"
                    ? (active.pagaStatusCode ?? "—")
                    : `•••• ${active.cardLast4 ?? "0000"}`}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Amount</p>
                <p className="mt-1 font-medium">{formatPrice(active.amount)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Date</p>
                <p className="mt-1 font-medium">{formatDateTime(active.date)}</p>
              </div>
            </div>

            {active.status !== "Refunded" && (
              <>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={pending}
                  onClick={() => handleRefund(active)}
                >
                  {pending ? "Saving…" : "Mark as refunded"}
                </Button>
                {active.source === "live" && (
                  <p className="text-center text-xs text-ink-faint">
                    Records the decision here only. Issue the actual refund in your Paga
                    dashboard &mdash; this does not move money.
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
