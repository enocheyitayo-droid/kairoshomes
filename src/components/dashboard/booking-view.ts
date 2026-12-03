import type { BookingRow } from "@/lib/paga/bookings";
import type { OrderRecord, OrderStatus, PaymentRecord, PaymentStatus } from "@/lib/types";

/**
 * One shape for the dashboard tables, whatever a row came from.
 *
 * The dashboard shows two kinds of record side by side: seeded demo data held
 * in the browser store, and real bookings paid for through Paga and held in
 * Supabase. They need the same columns but behave differently — a demo row's
 * status is edited in local state, a live one through a Server Action — so
 * each row carries its `source` and the tabs branch on it.
 */

export type RowSource = "live" | "demo";

export interface DashboardOrder {
  source: RowSource;
  /** Store id for demo rows, Paga reference for live ones. */
  key: string;
  reference: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  listingId: string;
  /** Live rows carry the title recorded at the time of payment. */
  listingTitle?: string;
  type: OrderRecord["type"];
  scheduledDate: string;
  createdAt: string;
  status: OrderStatus;
  amount: number;
  notes?: string;
  /** Live rows only: whether Paga actually took the money. */
  paymentStatus?: PaymentStatus;
}

export interface DashboardPayment {
  source: RowSource;
  key: string;
  transactionId: string;
  clientName: string;
  listingId: string;
  listingTitle?: string;
  amount: number;
  method: PaymentRecord["method"];
  status: PaymentStatus;
  date: string;
  /** Demo rows only — Paga's hosted page never shows us the card. */
  cardLast4?: string;
  /** Live rows only. */
  reference?: string;
  pagaStatusCode?: string | null;
}

/** How a booking's Paga state reads in the dashboard's payment vocabulary. */
export function paymentStatusOf(booking: BookingRow): PaymentStatus {
  if (booking.refunded_at) return "Refunded";
  if (booking.status === "paid") return "Paid";
  // A failed payment is not "pending" in Paga's eyes, but the dashboard only
  // has three states and showing it as Paid would be worse than showing it as
  // outstanding. The Orders tab shows the true Paga state alongside.
  return "Pending";
}

export function bookingToOrder(b: BookingRow): DashboardOrder {
  return {
    source: "live",
    key: b.reference,
    reference: b.reference,
    clientName: b.client_name,
    clientEmail: b.client_email,
    clientPhone: b.client_phone,
    listingId: b.listing_id,
    listingTitle: b.listing_title,
    type: b.order_type,
    scheduledDate: b.scheduled_for,
    createdAt: b.created_at,
    status: b.order_status,
    amount: b.amount,
    notes: b.notes ?? undefined,
    paymentStatus: paymentStatusOf(b),
  };
}

export function orderRecordToOrder(o: OrderRecord): DashboardOrder {
  return {
    source: "demo",
    key: o.id,
    reference: o.reference,
    clientName: o.clientName,
    clientEmail: o.clientEmail,
    clientPhone: o.clientPhone,
    listingId: o.listingId,
    type: o.type,
    scheduledDate: o.scheduledDate,
    createdAt: o.createdAt,
    status: o.status,
    amount: o.amount,
    notes: o.notes,
  };
}

/**
 * Bookings become payment rows only once Paga has settled them. A booking
 * still pending is someone who started a payment and may never finish it;
 * listing it as a payment would overstate what has been collected.
 */
export function bookingToPayment(b: BookingRow): DashboardPayment | null {
  if (b.status !== "paid") return null;
  return {
    source: "live",
    key: b.reference,
    transactionId: b.reference,
    clientName: b.client_name,
    listingId: b.listing_id,
    listingTitle: b.listing_title,
    amount: b.amount,
    method: b.payment_method,
    status: b.refunded_at ? "Refunded" : "Paid",
    date: b.paid_at ?? b.created_at,
    reference: b.reference,
    pagaStatusCode: b.paga_status_code,
  };
}

export function paymentRecordToPayment(p: PaymentRecord): DashboardPayment {
  return {
    source: "demo",
    key: p.id,
    transactionId: p.transactionId,
    clientName: p.clientName,
    listingId: p.listingId,
    amount: p.amount,
    method: p.method,
    status: p.status,
    date: p.date,
    cardLast4: p.cardLast4,
  };
}

export function byNewest<T extends { createdAt?: string; date?: string }>(a: T, b: T): number {
  const at = new Date(a.createdAt ?? a.date ?? 0).getTime();
  const bt = new Date(b.createdAt ?? b.date ?? 0).getTime();
  return bt - at;
}
