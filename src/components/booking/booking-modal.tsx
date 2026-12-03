"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Lock, ShieldCheck, TriangleAlert } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { formatPrice } from "@/lib/utils";
import { BOOKING_TYPES } from "@/lib/booking/pricing";
import type { Listing, OrderType } from "@/lib/types";

type Step = "details" | "review" | "redirecting";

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
  const [error, setError] = useState<string | null>(null);

  const config = BOOKING_TYPES[form.type];

  // Shown for information only. The server recomputes this figure when it
  // creates the payment, so what the customer is charged never depends on
  // anything the browser worked out or could tamper with.
  const amount = useMemo(() => config.computeAmount(listing.price), [config, listing.price]);

  function reset() {
    setStep("details");
    setForm(initialForm);
    setError(null);
  }

  function handleClose() {
    onClose();
    setTimeout(reset, 300);
  }

  function handleDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStep("review");
  }

  async function handlePay() {
    setError(null);
    setStep("redirecting");

    try {
      const res = await fetch("/api/paga/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          orderType: form.type,
          name: form.name,
          email: form.email,
          phone: form.phone,
          notes: form.notes,
          date: form.date,
          time: form.time,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.checkoutUrl) {
        // Include the status when the server sent no reason of its own, so a
        // failure is always traceable to a response rather than vanishing
        // into an unqualified "try again".
        setError(
          data.error ?? `Could not start the payment (server returned ${res.status}).`
        );
        setStep("review");
        return;
      }

      // Hand the customer over to Paga's hosted page. They come back to
      // /api/paga/return, which confirms the payment with Paga before anything
      // is treated as settled.
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Could not reach the payment service. Check your connection.");
      setStep("review");
    }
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
                  {Object.entries(BOOKING_TYPES).map(([key, cfg]) => (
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
                    placeholder="Adaeze Okonkwo"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    required
                    type="email"
                    placeholder="adaeze@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  required
                  placeholder="+234 801 234 5678"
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

          {step === "review" && (
            <motion.div
              key="review"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-5"
            >
              <button
                type="button"
                onClick={() => setStep("details")}
                className="text-xs text-ink-muted hover:text-ink"
              >
                &larr; Back
              </button>
              <h3 className="font-display text-2xl">Confirm and pay</h3>

              <div className="space-y-3 rounded-xl border border-hairline bg-surface-3 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">{config.method}</span>
                  <span className="font-medium">{formatPrice(amount)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-hairline pt-3 text-ink-muted">
                  <span>Property</span>
                  <span className="text-right font-medium text-ink">{listing.title}</span>
                </div>
                <div className="flex items-center justify-between text-ink-muted">
                  <span>Scheduled</span>
                  <span className="font-medium text-ink">
                    {form.date} at {form.time || "12:00"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-hairline pt-3 font-display text-base">
                  <span>Total due today</span>
                  <span className="text-accent">{formatPrice(amount)}</span>
                </div>
              </div>

              {error && (
                <p className="flex items-start gap-2 rounded-xl border border-hairline bg-surface-3 p-3 text-xs text-ink">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{error}</span>
                </p>
              )}

              <Button onClick={handlePay} size="lg" className="w-full">
                <Lock className="h-4 w-4" /> Pay {formatPrice(amount)} with Paga
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-faint">
                <ShieldCheck className="h-3.5 w-3.5" /> You&rsquo;ll finish on Paga&rsquo;s secure
                page &middot; card, transfer, USSD or Paga wallet
              </p>
            </motion.div>
          )}

          {step === "redirecting" && (
            <motion.div
              key="redirecting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center gap-4 py-24 text-center"
            >
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
              <p className="text-sm text-ink-muted">Taking you to Paga&hellip;</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  );
}
