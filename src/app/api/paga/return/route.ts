import { NextResponse } from "next/server";
import {
  verifyTransaction,
  pagaStatusOf,
  classifyPagaStatus,
} from "@/lib/paga/checkout";
import { findBooking, settleBooking } from "@/lib/paga/bookings";

/**
 * GET /api/paga/return
 *
 * Where Paga sends the customer's browser back to after the hosted checkout.
 * Paga appends `charge_reference`, `status_code` and `status_message`.
 *
 * The query string is treated as a hint, never as proof: anyone can open this
 * URL with `status_code=0`. So the booking is only settled after asking Paga
 * directly, over Basic auth with the secret key, whether that reference was
 * really paid — and for the amount we recorded before the redirect.
 */

function backTo(origin: string, status: string, reference?: string) {
  const url = new URL("/listings", origin);
  url.searchParams.set("payment", status);
  if (reference) url.searchParams.set("ref", reference);
  return NextResponse.redirect(url);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;

  const reference =
    url.searchParams.get("payment_reference") ??
    url.searchParams.get("charge_reference") ??
    url.searchParams.get("reference") ??
    "";

  if (!reference) return backTo(origin, "unknown");

  const booking = await findBooking(reference);
  if (!booking) return backTo(origin, "unknown", reference);

  // Already settled by the webhook, which usually arrives first.
  if (booking.status !== "pending") {
    return backTo(origin, booking.status === "paid" ? "success" : "failed", reference);
  }

  const verified = await verifyTransaction({
    reference,
    amountNaira: booking.amount,
  });

  if (!verified) return backTo(origin, "pending", reference);

  const code = pagaStatusOf(verified);
  let outcome = classifyPagaStatus(code);

  // Guard against a short payment being accepted as full settlement. A
  // shortfall is held as pending rather than failed: the money did arrive,
  // and that is a judgement for a person to make, not a silent write-off.
  if (
    outcome === "paid" &&
    verified.amount !== undefined &&
    Number(verified.amount) < booking.amount
  ) {
    console.warn("[paga return] short payment", {
      reference,
      expected: booking.amount,
      received: verified.amount,
    });
    outcome = "pending";
  }

  // Only a settled outcome is written. Pending is left alone so the webhook,
  // or a later return visit, can still record the real result.
  if (outcome !== "pending") {
    await settleBooking({
      reference,
      status: outcome,
      pagaStatusCode: code,
    });
  }

  return backTo(origin, outcome === "paid" ? "success" : outcome, reference);
}
