"use client";

/**
 * Paga (Nigerian payment processor) — client helper.
 *
 * Unlike Paystack's inline popup, Paga uses a server-signed redirect flow:
 *   1. We POST the customer details to /api/paga/initiate (a Next.js route).
 *   2. That server endpoint signs the request with our Paga HMAC key and
 *      calls Paga's Business API (`/paymentRequest`) to create a payment
 *      reference.
 *   3. Paga returns a payment URL (if configured for hosted checkout) OR a
 *      reference + bank/wallet details the customer pays to.
 *   4. We redirect the user to that URL (or show them instructions), then
 *      Paga calls our /api/paga/callback endpoint when payment completes.
 *
 * This file is the thin client wrapper. Secret credentials live server-side
 * only (never NEXT_PUBLIC_*), so the actual Paga call is in the API route.
 */

const PAGA_ENABLED = process.env.NEXT_PUBLIC_PAGA_ENABLED === "true";

export function isPagaEnabled(): boolean {
  return PAGA_ENABLED;
}

export interface PagaInitiateInput {
  amountNaira: number;
  email: string;
  name: string;
  phone: string;
  listingId: string;
  listingTitle: string;
  orderType: string;
  scheduledDate: string;
  scheduledTime: string;
}

export interface PagaInitiateResponse {
  /** Paga's own reference for this transaction. */
  reference: string;
  /** If present, redirect the customer here to pay. */
  paymentUrl?: string;
  /** If paymentUrl is absent, show these instructions to the customer. */
  instructions?: {
    bankName?: string;
    accountNumber?: string;
    accountName?: string;
    amount: number;
    note: string;
  };
}

export async function initiatePagaPayment(input: PagaInitiateInput): Promise<PagaInitiateResponse> {
  const res = await fetch("/api/paga/initiate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Paga initiation failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}
