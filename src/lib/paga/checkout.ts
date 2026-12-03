import "server-only";
import crypto from "node:crypto";
import {
  PAGA_CHECKOUT_BASE,
  PAGA_CURRENCY,
  PAGA_HASH_KEY,
  PAGA_PUBLIC_KEY,
  PAGA_SECRET_KEY,
} from "./config";

/**
 * Paga Checkout: building a payment link, verifying a notification hash, and
 * confirming a transaction server-to-server.
 *
 * Amounts are sent as a decimal string with exactly two places (e.g. "25000.00").
 * The same string must be used when recomputing a notification hash, because
 * Paga hashes the literal value it sent us.
 */

/** Format a naira amount the way Paga expects it in params and hashes. */
export function formatPagaAmount(naira: number): string {
  return naira.toFixed(2);
}

/**
 * Build the hosted-checkout URL to send the customer to.
 *
 * `chargeUrl` is where Paga returns the *customer's browser* after payment;
 * `callbackUrl` is where Paga POSTs its server-to-server notification. The
 * callback is the authoritative one — a browser redirect can be forged or
 * simply abandoned, so we never mark a booking paid on the redirect alone
 * without verifying it against Paga first.
 */
export function buildCheckoutUrl(params: {
  reference: string;
  amountNaira: number;
  email: string;
  phone?: string;
  chargeUrl: string;
  callbackUrl: string;
}): string {
  const url = new URL(`${PAGA_CHECKOUT_BASE}/checkout/params`);
  const q = url.searchParams;

  q.set("public_key", PAGA_PUBLIC_KEY ?? "");
  q.set("amount", formatPagaAmount(params.amountNaira));
  q.set("email", params.email);
  q.set("currency", PAGA_CURRENCY);
  q.set("payment_reference", params.reference);
  q.set("charge_url", params.chargeUrl);
  q.set("callback_url", params.callbackUrl);
  if (params.phone) q.set("phone_number", params.phone);
  // Payment methods offered on the hosted page.
  q.set("funding_sources", "CARD,TRANSFER,USSD,PAGA");

  return url.toString();
}

/**
 * Verify the `hash` field on a Checkout notification.
 *
 * Scheme: lowercase hex SHA-512 of `amount + timeStamp + paymentReference + hashKey`
 * concatenated with no separators. Compared in constant time so a mismatching
 * hash cannot be discovered byte by byte through timing.
 */
export function verifyNotificationHash(body: {
  amount?: unknown;
  timeStamp?: unknown;
  paymentReference?: unknown;
  hash?: unknown;
}): boolean {
  if (!PAGA_HASH_KEY) return false;
  if (typeof body.hash !== "string" || body.hash.length === 0) return false;

  const amount = String(body.amount ?? "");
  const timeStamp = String(body.timeStamp ?? "");
  const reference = String(body.paymentReference ?? "");

  const expected = crypto
    .createHash("sha512")
    .update(amount + timeStamp + reference + PAGA_HASH_KEY)
    .digest("hex");

  const given = body.hash.toLowerCase();
  if (given.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export interface PagaVerifyResult {
  /** "0" means the payment succeeded. */
  statusCode?: string;
  statusMessage?: string;
  paymentReference?: string;
  amount?: number;
  currency?: string;
}

/**
 * Ask Paga directly whether a reference was really paid, and for how much.
 *
 * This is the call that makes the flow trustworthy: it uses the secret key
 * over Basic auth, so its answer cannot be forged by anything the customer
 * controls. Both the redirect handler and the webhook go through it before a
 * booking is marked paid.
 */
export async function verifyTransaction(params: {
  reference: string;
  amountNaira: number;
}): Promise<PagaVerifyResult | null> {
  if (!PAGA_PUBLIC_KEY || !PAGA_SECRET_KEY) return null;

  const basic = Buffer.from(`${PAGA_PUBLIC_KEY}:${PAGA_SECRET_KEY}`).toString("base64");

  try {
    const res = await fetch(`${PAGA_CHECKOUT_BASE}/checkout/transaction/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${basic}`,
      },
      body: JSON.stringify({
        paymentReference: params.reference,
        publicKey: PAGA_PUBLIC_KEY,
        amount: formatPagaAmount(params.amountNaira),
        currency: PAGA_CURRENCY,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("[paga] verify HTTP", res.status, await res.text().catch(() => ""));
      return null;
    }
    return (await res.json()) as PagaVerifyResult;
  } catch (err) {
    console.error("[paga] verify network error", err);
    return null;
  }
}

/** A payment reference we can recognise later, unique per booking attempt. */
export function makePaymentReference(): string {
  return `KH-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
}
