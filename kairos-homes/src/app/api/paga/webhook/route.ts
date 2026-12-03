import { NextResponse } from "next/server";
import crypto from "crypto";

/**
 * POST /api/paga/webhook
 *
 * Paga's server-to-server callback — this is the authoritative "payment
 * confirmed" signal. Register this URL in your Paga dashboard as the
 * notification URL for payment requests. Paga signs each request with a
 * SHA-512 HMAC header derived from the payload + PAGA_HMAC_KEY.
 *
 * What this does (scaffold): verify the signature, log the event, then
 * update the order + payment records in Supabase. The Supabase write is
 * commented out because the Service Role key needs to be set first — a
 * Service Role write bypasses RLS so a webhook can mark an order Paid
 * without a user session. Add SUPABASE_SERVICE_ROLE_KEY to Vercel env vars,
 * then uncomment the block below.
 *
 * Security: NEVER use the anon key here — webhooks have no user session,
 * so RLS would (correctly) reject their writes unless you either use the
 * Service Role key or open up the policies, which is worse.
 */

const HMAC_KEY = process.env.PAGA_HMAC_KEY;

type PagaWebhookBody = {
  statusCode?: string;
  message?: string;
  referenceNumber?: string;
  invoiceNumber?: string;
  amount?: number;
  payerName?: string;
  payerPhoneNumber?: string;
  payerEmail?: string;
  paymentDate?: string;
  totalAmountPaid?: number;
};

export async function POST(req: Request) {
  if (!HMAC_KEY) {
    return NextResponse.json({ error: "Paga not configured" }, { status: 503 });
  }

  const raw = await req.text();
  const signature = req.headers.get("hash") || req.headers.get("x-paga-hash") || "";
  const expected = crypto.createHmac("sha512", HMAC_KEY).update(raw).digest("hex");

  if (!signature || signature !== expected) {
    console.warn("[paga webhook] signature mismatch — rejecting");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let body: PagaWebhookBody;
  try {
    body = JSON.parse(raw) as PagaWebhookBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  console.info("[paga webhook] received", {
    status: body.statusCode,
    reference: body.referenceNumber,
    amount: body.totalAmountPaid ?? body.amount,
  });

  // TODO (when SUPABASE_SERVICE_ROLE_KEY is set): write the confirmed
  // payment back to the database. Something like:
  //
  //   import { createClient } from "@supabase/supabase-js";
  //   const admin = createClient(
  //     process.env.NEXT_PUBLIC_SUPABASE_URL!,
  //     process.env.SUPABASE_SERVICE_ROLE_KEY!,
  //     { auth: { persistSession: false } }
  //   );
  //   await admin.from("payments").upsert({
  //     transaction_id: body.referenceNumber,
  //     amount: body.totalAmountPaid ?? body.amount,
  //     status: body.statusCode === "0" ? "Paid" : "Pending",
  //     date: body.paymentDate ?? new Date().toISOString(),
  //     ...
  //   });

  return NextResponse.json({ ok: true });
}
