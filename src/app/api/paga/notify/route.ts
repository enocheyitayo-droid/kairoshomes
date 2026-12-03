import { NextResponse } from "next/server";
import { PAGA_HASH_KEY } from "@/lib/paga/config";
import { verifyNotificationHash, verifyTransaction } from "@/lib/paga/checkout";
import { findBooking, settleBooking } from "@/lib/paga/bookings";

/**
 * POST /api/paga/notify
 *
 * Paga's server-to-server notification — the authoritative "payment happened"
 * signal, and the one that works even if the customer closes the tab before
 * being redirected back. Register this URL as the Checkout callback.
 *
 * Two independent checks have to pass before a booking is settled:
 *   1. The `hash` field matches SHA-512(amount + timeStamp + paymentReference + hashKey),
 *      proving the notification came from someone holding our hash key.
 *   2. Paga's own verify endpoint confirms the reference and amount.
 *
 * The second check is what makes a replayed or spoofed body harmless.
 *
 * Paga retries a notification up to three times, so this must be idempotent:
 * `settleBooking` only transitions a booking out of `pending`, which makes a
 * repeat delivery a no-op rather than a double settlement. We still answer 200
 * to a replay, otherwise Paga would keep retrying forever.
 */

interface NotifyBody {
  statusCode?: string;
  statusMessage?: string;
  paymentReference?: string;
  amount?: number | string;
  currency?: string;
  timeStamp?: string;
  hash?: string;
}

export async function POST(req: Request) {
  if (!PAGA_HASH_KEY) {
    return NextResponse.json({ error: "Paga is not configured." }, { status: 503 });
  }

  const raw = await req.text();

  let body: NotifyBody;
  try {
    body = JSON.parse(raw) as NotifyBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!verifyNotificationHash(body)) {
    console.warn("[paga notify] hash mismatch — rejected", {
      reference: body.paymentReference,
    });
    return NextResponse.json({ error: "Invalid hash." }, { status: 401 });
  }

  const reference = body.paymentReference ?? "";
  if (!reference) {
    return NextResponse.json({ error: "Missing paymentReference." }, { status: 400 });
  }

  const booking = await findBooking(reference);
  if (!booking) {
    // Nothing we can do with a reference we never issued, but keep answering
    // 200 so Paga stops retrying a notification we will never recognise.
    console.warn("[paga notify] unknown reference", reference);
    return NextResponse.json({ ok: true, ignored: "unknown reference" });
  }

  if (booking.status !== "pending") {
    return NextResponse.json({ ok: true, replay: true });
  }

  const verified = await verifyTransaction({
    reference,
    amountNaira: booking.amount,
  });

  if (!verified) {
    // Could not reach Paga to confirm. Leave the booking pending and fail
    // loudly, so Paga retries rather than us guessing from the body alone.
    return NextResponse.json({ error: "Could not verify with Paga." }, { status: 503 });
  }

  const paid =
    verified.statusCode === "0" &&
    (verified.amount === undefined || Number(verified.amount) >= booking.amount);

  await settleBooking({
    reference,
    status: paid ? "paid" : "failed",
    pagaStatusCode: verified.statusCode ?? null,
  });

  console.info("[paga notify] settled", { reference, paid });
  return NextResponse.json({ ok: true });
}
