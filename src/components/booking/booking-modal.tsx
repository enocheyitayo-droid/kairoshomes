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
import type { Listing, OrderType, PaymentMethod } from "@/lib/types";

const TYPE_CONFIG: Record<
  OrderType,
  { label: string; method: PaymentMethod; computeAmount: (price: number) => number; blurb: string }
> = {
  Viewing: {
    label: "Book a walkthrough",
    method: "Viewing Fee",
    computeAmount: () => 250,
    blurb: "A fully refundable fee that confirms your private walkthrough slot.",
  },
  "Reservation Order": {
    label: "Pay a reservation / holding deposit",
    method: "Reservation Deposit",
    computeAmount: (price) => Math.max(5000, Math.round((price * 0.01) / 500) * 500),
    blurb: "Holds the property off-market while your financing and paperwork clear.",
  },
  "Offer/Inquiry": {
    label: "Submit an order / offer",
    method: "Offer Earnest Money",
    computeAmount: (price) => Math.max(10000, Math.round((price * 0.015) / 500) * 500),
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
  }

  function handleClose() {
    onClose();
    setTimeout(reset, 300);
  }

  function handleDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("payment");
  }

  function handlePaySubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("processing");

    // Simulated Stripe-ready payment intent: { amount, currency, method, status }
    window.setTimeout(() => {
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
      const txn = makeTransactionId();
      addPayment({
        transactionId: txn,
        orderId: order.id,
        listingId: listing.id,
        clientName: form.name,
        amount,
        method: config.method,
        status: "Paid",
        date: new Date().toISOString(),
        cardLast4: card.number.replace(/\D/g, "").slice(-4) || "0000",
      });
      setReference(order.reference);
      setTransactionId(txn);
      setStep("confirmation");
    }, 1400);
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

              <Button type="submit" size="lg" className="w-full">
                Continue to payment &mdash; {formatPrice(amount)}
              </Button>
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
              <h3 className="font-display text-2xl">You&rsquo;re all set.</h3>
              <p className="max-w-sm text-sm text-ink-muted">
                A confirmation has been sent to {form.email}. Your reference
                number is below &mdash; keep it for your records.
              </p>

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
