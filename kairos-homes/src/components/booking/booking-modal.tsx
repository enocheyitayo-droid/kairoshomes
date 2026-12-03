"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { useKairosStore } from "@/lib/store";
import { formatPrice, makeTransactionId } from "@/lib/utils";
import { initiatePagaPayment, isPagaEnabled } from "@/lib/paga";
import type { Listing, OrderType, PaymentMethod } from "@/lib/types";

const TYPE_CONFIG: Record<
  OrderType,
  { label: string; method: PaymentMethod; computeAmount: (price: number) => number; blurb: string }
> = {
  Viewing: {
    label: "Book a walkthrough",
    method: "Viewing Fee",
    computeAmount: () => 25000, // ₦25,000 fully-refundable booking fee
    blurb: "A fully refundable fee that confirms your private walkthrough slot.",
  },
  "Reservation Order": {
    label: "Pay a reservation / holding deposit",
    method: "Reservation Deposit",
    // 1% of list price, minimum ₦500,000, rounded to the nearest ₦50,000
    computeAmount: (price) => Math.max(500000, Math.round((price * 0.01) / 50000) * 50000),
    blurb: "Holds the property off-market while your financing and paperwork clear.",
  },
  "Offer/Inquiry": {
    label: "Submit an order / offer",
    method: "Offer Earnest Money",
    // 1.5% of list price, minimum ₦1,000,000
    computeAmount: (price) => Math.max(1000000, Math.round((price * 0.015) / 50000) * 50000),
    blurb: "Earnest money accompanying your written offer, held in escrow.",
  },
};

type Step = "details" | "payment" | "processing" | "confirmation";

interface FormState {
  type: OrderType;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

const initialForm: FormState = {
  type: "Viewing",
  date: "",
  time: "",
  name: "",
  email: "",
  phone: "",
  notes: "",
};

export function BookingModal({
  listing,
  open,
  onClose,
}: {
  listing: Listing;
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("details");
  const [form, setForm] = useState<FormState>(initialForm);
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvc: "" });
  const [reference, setReference] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  const addOrder = useKairosStore((s) => s.addOrder);
  const addPayment = useKairosStore((s) => s.addPayment);

  const config = TYPE_CONFIG[form.type];
  const amount = useMemo(() => config.computeAmount(listing.price), [config, listing.price]);

  function reset() {
    setStep("details");
    setForm(initialForm);
    setCard({ number: "", name: "", expiry: "", cvc: "" });
    setReference(null);
    setTransactionId(null);
    setPagaInstructions(null);
    setPayError(null);
  }

  function handleClose() {
    onClose();
    setTimeout(reset, 300);
  }

  const [payError, setPayError] = useState<string | null>(null);

  const [pagaInstructions, setPagaInstructions] = useState<{
    reference: string;
    amount: number;
    note: string;
  } | null>(null);

  async function handleDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPayError(null);

    // Paga is a server-signed redirect flow — if a paymentUrl comes back,
    // the customer leaves the site to finish the payment on Paga's page;
    // if only instructions come back (bank transfer / USSD), we show those.
    // Either way the authoritative status comes later via the webhook, so
    // we optimistically create the order record now and let the webhook
    // promote its payment status in the database.
    if (isPagaEnabled()) {
      setStep("processing");
      try {
        const res = await initiatePagaPayment({
          amountNaira: amount,
          email: form.email,
          name: form.name,
          phone: form.phone,
          listingId: listing.id,
          listingTitle: listing.title,
          orderType: form.type,
          scheduledDate: form.date,
          scheduledTime: form.time,
        });

        // Always record the order locally so you see it in the dashboard
        finaliseOrder(res.reference, "paga");

        if (res.paymentUrl) {
          // Hosted checkout — send them to Paga to pay
          window.location.href = res.paymentUrl;
        } else if (res.instructions) {
          setPagaInstructions({
            reference: res.reference,
            amount: res.instructions.amount,
            note: res.instructions.note,
          });
          // Stay on confirmation step; finaliseOrder already set step to "confirmation"
        }
      } catch (err) {
        setPayError(err instanceof Error ? err.message : "Payment could not be started");
        setStep("details");
      }
      return;
    }

    setStep("payment");
  }

  function finaliseOrder(externalRef: string, source: "paga" | "demo") {
    const order = addOrder({
      listingId: listing.id,
      type: form.type,
      clientName: form.name,
      clientEmail: form.email,
      clientPhone: form.phone,
      notes: form.notes || undefined,
      scheduledDate: new Date(`${form.date}T${form.time || "12:00"}:00`).toISOString(),
      status: "New",
      amount,
    });
    const txn = source === "paga" ? externalRef : makeTransactionId();
    addPayment({
      transactionId: txn,
      orderId: order.id,
      listingId: listing.id,
      clientName: form.name,
      amount,
      method: config.method,
      status: "Paid",
      date: new Date().toISOString(),
      cardLast4: source === "demo" ? card.number.replace(/\D/g, "").slice(-4) || "0000" : "----",
    });
    setReference(order.reference);
    setTransactionId(txn);
    setStep("confirmation");
  }

  function handlePaySubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("processing");
    window.setTimeout(() => finaliseOrder(makeTransactionId(), "demo"), 1400);
  }

  return (
    <Modal open={open} onClose={handleClose} maxWidth="max-w-xl" title={`Book ${listing.title}`}>
      <div className="p-8">
        <AnimatePresence mode="wait">
          {step === "details" && (
            <motion.form
              key="details"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              onSubmit={handleDetailsSubmit}
              className="space-y-5"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                  {listing.title}
                </span>
                <h3 className="mt-1 font-display text-2xl">Reserve your visit</h3>
                <p className="mt-1 text-sm text-ink-muted">{listing.location}</p>
              </div>

              <div>
                <Label>What are you booking?</Label>
                <Select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as OrderType })}
                >
                  {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                    <option key={key} value={key}>
                      {cfg.label}
                    </option>
                  ))}
                </Select>
                <p className="mt-1.5 text-xs text-ink-faint">{config.blurb}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Preferred date</Label>
                  <Input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Preferred time</Label>
                  <Input
                    type="time"
                    required
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label>Full name</Label>
                  <Input
                    required
                    placeholder="Jordan Avery"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    required
                    type="email"
                    placeholder="jordan@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  required
                  placeholder="+1 (555) 000-0000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <Label>Notes (optional)</Label>
                <Textarea
                  rows={3}
                  placeholder="Anything we should know ahead of time?"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              {payError && (
                <p className="text-sm text-red-400">{payError}</p>
              )}
              <Button type="submit" size="lg" className="w-full">
                {isPagaEnabled() ? "Pay with Paga" : "Continue to payment"} &mdash; {formatPrice(amount)}
              </Button>
              {isPagaEnabled() && (
                <p className="text-center text-xs text-ink-faint">
                  Secure payment via Paga — bank transfer, USSD, or Paga wallet.
                </p>
              )}
            </motion.form>
          )}

          {step === "payment" && (
            <motion.form
              key="payment"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              onSubmit={handlePaySubmit}
              className="space-y-5"
            >
              <button
                type="button"
                onClick={() => setStep("details")}
                className="text-xs text-ink-muted hover:text-ink"
              >
                &larr; Back
              </button>
              <h3 className="font-display text-2xl">Checkout</h3>

              <div className="rounded-xl border border-hairline bg-surface-3 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">{config.method}</span>
                  <span className="font-medium">{formatPrice(amount)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-hairline pt-2 text-ink-muted">
                  <span>Processing fee</span>
                  <span>₦0</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-hairline pt-2 font-display text-base">
                  <span>Total due today</span>
                  <span className="text-accent">{formatPrice(amount)}</span>
                </div>
              </div>

              <div>
                <Label>Card number</Label>
                <div className="relative">
                  <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                  <Input
                    required
                    inputMode="numeric"
                    maxLength={19}
                    placeholder="4242 4242 4242 4242"
                    className="pl-9"
                    value={card.number}
                    onChange={(e) =>
                      setCard({
                        ...card,
                        number: e.target.value
                          .replace(/[^\d]/g, "")
                          .replace(/(.{4})/g, "$1 ")
                          .trim(),
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Name on card</Label>
                <Input
                  required
                  placeholder={form.name || "Jordan Avery"}
                  value={card.name}
                  onChange={(e) => setCard({ ...card, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Expiry</Label>
                  <Input
                    required
                    placeholder="MM/YY"
                    maxLength={5}
                    value={card.expiry}
                    onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                  />
                </div>
                <div>
                  <Label>CVC</Label>
                  <Input
                    required
                    placeholder="123"
                    maxLength={4}
                    inputMode="numeric"
                    value={card.cvc}
                    onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })}
                  />
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full">
                <Lock className="h-4 w-4" /> Pay {formatPrice(amount)}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-faint">
                <ShieldCheck className="h-3.5 w-3.5" /> Simulated checkout &middot; Stripe-ready intent
                structure &middot; no real charge is made
              </p>
            </motion.form>
          )}

          {step === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center gap-4 py-24 text-center"
            >
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
              <p className="text-sm text-ink-muted">Confirming your payment&hellip;</p>
            </motion.div>
          )}

          {step === "confirmation" && (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-4 py-8 text-center"
            >
              <CheckCircle2 className="h-12 w-12 text-ok" />
              <h3 className="font-display text-2xl">
                {pagaInstructions ? "Almost there." : "You’re all set."}
              </h3>
              <p className="max-w-sm text-sm text-ink-muted">
                {pagaInstructions
                  ? "Your order is reserved. Complete payment using the details below — your status will update automatically once Paga confirms."
                  : `A confirmation has been sent to ${form.email}. Your reference number is below — keep it for your records.`}
              </p>

              {pagaInstructions && (
                <div className="w-full space-y-2 rounded-xl border border-accent/40 bg-accent/10 p-4 text-left text-sm">
                  <p className="font-medium text-accent">Paga payment instructions</p>
                  <p className="text-ink-muted">{pagaInstructions.note}</p>
                </div>
              )}

              <div className="mt-2 w-full space-y-3 rounded-xl border border-hairline bg-surface-3 p-5 text-left text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Order reference</span>
                  <span className="font-mono font-medium">{reference}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Transaction ID</span>
                  <span className="font-mono font-medium">{transactionId}</span>
                </div>
                <div className="flex items-center justify-between border-t border-hairline pt-3">
                  <span className="text-ink-muted">{config.method}</span>
                  <span className="font-medium">{formatPrice(amount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Status</span>
                  <span className="inline-flex items-center gap-1 font-medium text-ok">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-ink-muted">
                    <CalendarClock className="h-3.5 w-3.5" /> Scheduled
                  </span>
                  <span className="font-medium">
                    {form.date} at {form.time}
                  </span>
                </div>
              </div>

              <Button onClick={handleClose} size="lg" className="mt-2 w-full">
                Done
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  );
}
