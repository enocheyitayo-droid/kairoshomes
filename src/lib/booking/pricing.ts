import type { OrderType, PaymentMethod } from "@/lib/types";
import { SEED_LISTINGS } from "@/lib/seed-data";

/**
 * What each booking type costs, and what it is called on a payment record.
 *
 * This module is the single source of truth for booking amounts and is
 * imported by BOTH the browser (to display the figure) and the server (to
 * decide what the customer is actually charged). The server never accepts an
 * amount from the client: it recomputes it here from the listing id and the
 * booking type. Otherwise a customer could edit the amount in the request and
 * pay a token sum for a multi-million-naira deposit.
 *
 * All figures are in whole naira.
 */

export interface BookingTypeConfig {
  /** Wording shown in the booking dropdown. */
  label: string;
  /** How the payment is labelled on an order/payment record. */
  method: PaymentMethod;
  /** Amount due, in naira, given the listing's asking price. */
  computeAmount: (listingPrice: number) => number;
  /** One-line explanation shown under the dropdown. */
  blurb: string;
}

/** Round up to the nearest ₦500 so quoted figures stay tidy. */
function toNearest500(value: number): number {
  return Math.round(value / 500) * 500;
}

export const BOOKING_TYPES: Record<OrderType, BookingTypeConfig> = {
  Viewing: {
    label: "Book a walkthrough",
    method: "Viewing Fee",
    // Flat fee, refunded against the purchase. Was $250 before the switch to
    // naira; ₦25,000 is the naira-denominated equivalent in intent, not a
    // currency conversion. Change this one number to reprice walkthroughs.
    computeAmount: () => 25_000,
    blurb: "A fully refundable fee that confirms your private walkthrough slot.",
  },
  "Reservation Order": {
    label: "Pay a reservation / holding deposit",
    method: "Reservation Deposit",
    computeAmount: (price) => Math.max(500_000, toNearest500(price * 0.01)),
    blurb: "Holds the property off-market while your financing and paperwork clear.",
  },
  "Offer/Inquiry": {
    label: "Submit an order / offer",
    method: "Offer Earnest Money",
    computeAmount: (price) => Math.max(1_000_000, toNearest500(price * 0.015)),
    blurb: "Earnest money accompanying your written offer, held in escrow.",
  },
};

export function isOrderType(value: unknown): value is OrderType {
  return typeof value === "string" && value in BOOKING_TYPES;
}

/**
 * Recompute, server-side, what a booking must cost.
 *
 * Returns null when the listing is not one the server knows about. Listings
 * created through the dashboard live only in the browser's local store, so the
 * server cannot price them — this deliberately fails closed rather than
 * trusting a client-supplied amount.
 */
export function quoteBooking(
  listingId: string,
  orderType: OrderType
): { amount: number; method: PaymentMethod; listingTitle: string } | null {
  const listing = SEED_LISTINGS.find((l) => l.id === listingId);
  if (!listing) return null;

  const config = BOOKING_TYPES[orderType];
  return {
    amount: config.computeAmount(listing.price),
    method: config.method,
    listingTitle: listing.title,
  };
}
