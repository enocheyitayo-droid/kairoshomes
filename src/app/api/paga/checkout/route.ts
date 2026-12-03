import { NextResponse } from "next/server";
import { isPagaConfigured, missingPagaVars, siteOrigin } from "@/lib/paga/config";
import { buildCheckoutUrl, makePaymentReference } from "@/lib/paga/checkout";
import {
  createPendingBooking,
  isBookingStoreConfigured,
  missingBookingStoreVars,
} from "@/lib/paga/bookings";
import { isOrderType, quoteBooking } from "@/lib/booking/pricing";
import { PAGA_CURRENCY } from "@/lib/paga/config";

/**
 * POST /api/paga/checkout
 *
 * Starts a booking payment. Takes the customer's details and which listing
 * they are booking, decides the amount itself, records the booking as pending,
 * and returns the Paga-hosted checkout URL for the browser to navigate to.
 *
 * The request body carries NO amount. The amount is recomputed here from the
 * listing and booking type, so the figure the customer is charged cannot be
 * altered by editing the request.
 */

interface CheckoutBody {
  listingId?: unknown;
  orderType?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  notes?: unknown;
  date?: unknown;
  time?: unknown;
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(req: Request) {
  // Any unexpected throw below would otherwise reach the client as an HTML
  // error page, which the browser cannot parse as JSON — leaving the customer
  // with a generic "could not start the payment" and nothing to act on.
  try {
    return await handleCheckout(req);
  } catch (err) {
    console.error("[paga] checkout threw", err);
    return NextResponse.json(
      {
        error: `Payment could not be started: ${
          err instanceof Error ? err.message : "unexpected server error"
        }`,
      },
      { status: 500 }
    );
  }
}

async function handleCheckout(req: Request) {
  if (!isPagaConfigured()) {
    return NextResponse.json(
      {
        error:
          `Paga is not configured on this deployment. Missing: ${missingPagaVars().join(", ")}.`,
      },
      { status: 503 }
    );
  }

  if (!isBookingStoreConfigured()) {
    return NextResponse.json(
      {
        error: `Bookings cannot be recorded. Missing in Vercel: ${missingBookingStoreVars().join(
          ", "
        )}. Set it, redeploy, then run supabase/bookings.sql.`,
      },
      { status: 503 }
    );
  }

  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const listingId = str(body.listingId);
  const orderType = body.orderType;
  const name = str(body.name);
  const email = str(body.email);
  const phone = str(body.phone);
  const notes = str(body.notes);
  const date = str(body.date);
  const time = str(body.time);

  if (!isOrderType(orderType)) {
    return NextResponse.json({ error: "Unknown booking type." }, { status: 400 });
  }
  if (!name || !email || !phone || !date) {
    return NextResponse.json(
      { error: "Name, email, phone and date are all required." },
      { status: 400 }
    );
  }
  // Loose shape check only; Paga and the customer's bank do the real validation.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email address looks wrong." }, { status: 400 });
  }

  const scheduled = new Date(`${date}T${time || "12:00"}:00`);
  if (Number.isNaN(scheduled.getTime())) {
    return NextResponse.json({ error: "That date and time could not be read." }, { status: 400 });
  }

  // The server decides the price. A listing the server does not know about
  // (one created in the dashboard, which lives only in the browser's store)
  // cannot be priced here, so the booking is refused rather than guessed at.
  const quote = quoteBooking(listingId, orderType);
  if (!quote) {
    return NextResponse.json(
      { error: "That property cannot be booked online yet." },
      { status: 400 }
    );
  }

  const reference = makePaymentReference();
  const origin = siteOrigin();

  const created = await createPendingBooking({
    reference,
    listing_id: listingId,
    listing_title: quote.listingTitle,
    order_type: orderType,
    payment_method: quote.method,
    amount: quote.amount,
    currency: PAGA_CURRENCY,
    client_name: name,
    client_email: email,
    client_phone: phone,
    notes: notes || null,
    scheduled_for: scheduled.toISOString(),
  });

  if (!created.ok) {
    return NextResponse.json(
      { error: "Could not record that booking. Please try again." },
      { status: 500 }
    );
  }

  const checkoutUrl = buildCheckoutUrl({
    reference,
    amountNaira: quote.amount,
    email,
    phone,
    chargeUrl: `${origin}/api/paga/return`,
    callbackUrl: `${origin}/api/paga/notify`,
  });

  return NextResponse.json({
    reference,
    amount: quote.amount,
    method: quote.method,
    checkoutUrl,
  });
}
