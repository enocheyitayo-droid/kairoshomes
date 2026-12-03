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

/**
 * Exactly which variables are absent.
 *
 * Named individually rather than listed together, so a message about a
 * misconfigured deployment points at the one thing to fix instead of sending
 * someone to re-check settings that are already correct.
 */
export function missingBookingStoreVars(): string[] {
  const missing: string[] = [];
  if (!SUPABASE_URL) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  return missing;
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

/** Workflow state the team moves by hand, independent of whether Paga paid. */
export type BookingOrderStatus = "New" | "Confirmed" | "Completed" | "Cancelled";

export interface BookingRow {
  reference: string;
  listing_id: string;
  listing_title: string;
  order_type: OrderType;
  payment_method: PaymentMethod;
  amount: number;
  currency: string;
  status: BookingPaymentStatus;
  order_status: BookingOrderStatus;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string | null;
  scheduled_for: string;
  paga_status_code: string | null;
  paid_at: string | null;
  refunded_at: string | null;
  created_at: string;
}

/** Record a booking as awaiting payment, before the customer is redirected. */
export async function createPendingBooking(
  row: Omit<
    BookingRow,
    "status" | "order_status" | "paga_status_code" | "paid_at" | "refunded_at" | "created_at"
  >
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

/**
 * Every booking, newest first, for the dashboard.
 *
 * Reads with the service role because the table has RLS on with no permissive
 * policy, so there is no browser-side path to this data at all — the dashboard
 * page fetches it on the server and passes it down as props.
 */
export interface BookingsResult {
  bookings: BookingRow[];
  /**
   * Why the list is empty, when it is empty for a reason worth telling the
   * admin about. An empty list and a broken connection look identical on
   * screen otherwise, and "no bookings yet" is a damaging thing to show
   * someone whose payments are in fact arriving.
   */
  error: string | null;
}

export async function listBookings(limit = 200): Promise<BookingsResult> {
  const db = admin();
  if (!db) {
    return {
      bookings: [],
      error: `Supabase is not configured on this deployment. Missing in Vercel: ${missingBookingStoreVars().join(
        ", "
      )}.`,
    };
  }

  const { data, error } = await db
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[bookings] list failed", error.message);
    const missingTable = /schema cache|does not exist|relation .* does not exist/i.test(
      error.message
    );
    return {
      bookings: [],
      error: missingTable
        ? "The bookings table does not exist yet. Run supabase/bookings.sql in the Supabase SQL editor."
        : `Could not load bookings: ${error.message}`,
    };
  }
  return { bookings: (data ?? []) as BookingRow[], error: null };
}

/** Move a booking along the team's workflow. Does not touch payment state. */
export async function setBookingOrderStatus(
  reference: string,
  orderStatus: BookingOrderStatus
): Promise<boolean> {
  const db = admin();
  if (!db) return false;

  const { error } = await db
    .from("bookings")
    .update({ order_status: orderStatus })
    .eq("reference", reference);

  if (error) {
    console.error("[bookings] order status update failed", error.message);
    return false;
  }
  return true;
}

/**
 * Record that a paid booking was refunded.
 *
 * This writes down a decision; it does not move money. The refund itself has
 * to be issued in the Paga dashboard, and this is deliberately not wired to
 * Paga's API so that a stray click in the dashboard cannot return funds.
 *
 * Restricted to bookings that were actually paid, so a pending or failed one
 * cannot be marked refunded.
 */
export async function markBookingRefunded(reference: string): Promise<boolean> {
  const db = admin();
  if (!db) return false;

  const { data, error } = await db
    .from("bookings")
    .update({ refunded_at: new Date().toISOString() })
    .eq("reference", reference)
    .eq("status", "paid")
    .is("refunded_at", null)
    .select("reference");

  if (error) {
    console.error("[bookings] refund mark failed", error.message);
    return false;
  }
  return (data?.length ?? 0) > 0;
}
