"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, TriangleAlert, X } from "lucide-react";

/**
 * Outcome banner shown after Paga sends the customer back to the site.
 *
 * /api/paga/return settles the booking and then redirects here with
 * `?payment=success|failed|pending|unknown&ref=...`. This component only
 * reports what that route decided — it never decides anything itself, because
 * a query string is attacker-controlled and cannot be trusted as proof of
 * payment.
 */

const MESSAGES = {
  success: {
    icon: CheckCircle2,
    tone: "text-ok",
    title: "Payment received.",
    body: "Your booking is confirmed and our team will be in touch shortly to finalise the details.",
  },
  pending: {
    icon: Clock,
    tone: "text-accent",
    title: "Payment is still being confirmed.",
    body: "Paga has not finished confirming this one yet. We will email you as soon as it clears — no need to pay again.",
  },
  failed: {
    icon: TriangleAlert,
    tone: "text-accent",
    title: "That payment did not go through.",
    body: "Nothing has been charged. You can start the booking again, or reach out and we will help.",
  },
  unknown: {
    icon: TriangleAlert,
    tone: "text-ink-muted",
    title: "We could not match that payment.",
    body: "If you believe you were charged, contact us with your reference and we will trace it.",
  },
} as const;

type Outcome = keyof typeof MESSAGES;

function isOutcome(value: string | null): value is Outcome {
  return value !== null && value in MESSAGES;
}

export function PaymentStatusBanner() {
  const params = useSearchParams();
  const status = params.get("payment");
  const reference = params.get("ref");
  const [dismissed, setDismissed] = useState(false);

  // A fresh redirect should always show, even if an earlier banner was closed.
  useEffect(() => {
    setDismissed(false);
  }, [status, reference]);

  if (!isOutcome(status) || dismissed) return null;

  const { icon: Icon, tone, title, body } = MESSAGES[status];

  return (
    <div
      role="status"
      className="relative mb-10 flex items-start gap-3 rounded-2xl border border-hairline bg-surface-2 p-5"
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-ink-muted">{body}</p>
        {reference && (
          <p className="mt-2 text-xs text-ink-faint">
            Reference <span className="font-mono text-ink-muted">{reference}</span>
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="-m-1 rounded-full p-1 text-ink-faint transition-colors hover:text-ink"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
