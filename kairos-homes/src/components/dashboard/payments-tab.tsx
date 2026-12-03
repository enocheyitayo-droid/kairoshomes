"use client";

import { useMemo, useState } from "react";
import { Search, Download } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { downloadCSV, formatDateTime, formatPrice } from "@/lib/utils";
import type { PaymentRecord, PaymentStatus } from "@/lib/types";

const STATUSES: PaymentStatus[] = ["Pending", "Paid", "Refunded"];

export function PaymentsTab() {
  const payments = useKairosStore((s) => s.payments);
  const listings = useKairosStore((s) => s.listings);
  const updatePaymentStatus = useKairosStore((s) => s.updatePaymentStatus);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PaymentStatus | "All">("All");
  const [active, setActive] = useState<PaymentRecord | null>(null);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      const matchQuery =
        query.trim() === "" ||
        p.clientName.toLowerCase().includes(query.toLowerCase()) ||
        p.transactionId.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === "All" || p.status === status;
      return matchQuery && matchStatus;
    });
  }, [payments, query, status]);

  function listingTitle(id: string) {
    return listings.find((l) => l.id === id)?.title ?? "Unknown listing";
  }

  function handleExport() {
    downloadCSV(
      "kairos-homes-payments.csv",
      filtered.map((p) => ({
        transaction_id: p.transactionId,
        client: p.clientName,
        property: listingTitle(p.listingId),
        amount: p.amount,
        method: p.method,
        status: p.status,
        date: p.date,
        card_last4: p.cardLast4,
      }))
    );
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
        <Button variant="secondary" onClick={handleExport}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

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
        <Select value={status} onChange={(e) => setStatus(e.target.value as PaymentStatus | "All")} className="sm:w-44">
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-hairline">
        <table className="w-full min-w-[820px] text-left text-sm">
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
              <tr key={p.id} className="border-t border-hairline">
                <td className="px-5 py-4 font-mono text-xs text-ink-muted">{p.transactionId}</td>
                <td className="px-5 py-4 font-medium">{p.clientName}</td>
                <td className="px-5 py-4 text-sm">{listingTitle(p.listingId)}</td>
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
            <div>
              <p className="text-xs uppercase tracking-wide text-ink-faint">Transaction ID</p>
              <p className="font-mono text-base">{active.transactionId}</p>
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
                <p className="mt-1 font-medium">{listingTitle(active.listingId)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Method</p>
                <p className="mt-1 font-medium">{active.method}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Card</p>
                <p className="mt-1 font-medium">&bull;&bull;&bull;&bull; {active.cardLast4}</p>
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
              <Button
                variant="outline"
                className="w-full"
                onClick={() => updatePaymentStatus(active.id, "Refunded")}
              >
                Mark as refunded
              </Button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
