import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/auth/config";
import type { OrderType, PaymentMethod } from "@/lib/types";

/**
 * Server-side store for bookings that are being paid for.
 *
 * Why this exists: the dashboard's orders and payments live in a browser
 * `localStorage` store, which a payment flow cannot rely on. Paga's webhook
 * arrives as a bare server-to-server POST with no browser, no session and no
 * access to anyone's local storage, so there has to be a server-side record of
 * "reference X is a ₦Y viewing for listing Z" before the customer leaves for
 * the hosted checkout. That record is what the webhook updates, and it is what
 * we compare Paga's reported amount against.
 *
 * Writes use the service-role key, which bypasses row-level security. That is
 * correct and necessary here — a webhook has no user session, so RLS would
 * otherwise (rightly) reject it — but it means this module must never be
 * imported into client code. The `server-only` import above enforces that at
 * build time.
 */

const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isBookingStoreConfigured(): boolean {
  return Boolean(SUPABASE_URL && SERVICE_ROLE_KEY);
}

let cached: SupabaseClient | null = null;

function admin(): SupabaseClient | null {
  if (!isBookingStoreConfigured()) return null;
  cached ??= createClient(SUPABASE_URL!, SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

export type BookingPaymentStatus = "pending" | "paid" | "failed";

export interface BookingRow {
  reference: string;
  listing_id: string;
  listing_title: string;
  order_type: OrderType;
  payment_method: PaymentMethod;
  amount: number;
  currency: string;
  status: BookingPaymentStatus;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string | null;
  scheduled_for: string;
  paga_status_code: string | null;
  paid_at: string | null;
  created_at: string;
}

/** Record a booking as awaiting payment, before the customer is redirected. */
export async function createPendingBooking(
  row: Omit<BookingRow, "status" | "paga_status_code" | "paid_at" | "created_at">
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = admin();
  if (!db) return { ok: false, error: "Booking store is not configured." };

  const { error } = await db.from("bookings").insert({ ...row, status: "pending" });
  if (error) {
    console.error("[bookings] insert failed", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

/** Look a booking up by the reference we handed to Paga. */
export async function findBooking(reference: string): Promise<BookingRow | null> {
  const db = admin();
  if (!db) return null;

  const { data, error } = await db
    .from("bookings")
    .select("*")
    .eq("reference", reference)
    .maybeSingle();

  if (error) {
    console.error("[bookings] lookup failed", error.message);
    return null;
  }
  return (data as BookingRow | null) ?? null;
}

/**
 * Settle a booking once Paga has confirmed it.
 *
 * Only ever moves a booking out of `pending`, so a replayed webhook (Paga
 * retries up to three times) cannot overwrite a settled record or double-count
 * a payment. The filter on `status` makes that atomic in the database rather
 * than in a read-then-write race here.
 */
export async function settleBooking(params: {
  reference: string;
  status: Exclude<BookingPaymentStatus, "pending">;
  pagaStatusCode: string | null;
}): Promise<boolean> {
  const db = admin();
  if (!db) return false;

  const { data, error } = await db
    .from("bookings")
    .update({
      status: params.status,
      paga_status_code: params.pagaStatusCode,
      paid_at: params.status === "paid" ? new Date().toISOString() : null,
    })
    .eq("reference", params.reference)
    .eq("status", "pending")
    .select("reference");

  if (error) {
    console.error("[bookings] settle failed", error.message);
    return false;
  }
  // Empty result means it was already settled — not an error, just a replay.
  return (data?.length ?? 0) > 0;
}
