import { NextResponse } from "next/server";
import crypto from "crypto";

/**
 * POST /api/paga/initiate
 *
 * Creates a Paga payment request and returns either a checkout URL or
 * bank-transfer instructions back to the client. Server-only — the Paga
 * principal/credentials/HMAC-key never reach the browser.
 *
 * Env vars needed (server-side, NOT prefixed with NEXT_PUBLIC_):
 *   PAGA_PRINCIPAL        — your Paga public client ID
 *   PAGA_CREDENTIALS      — your Paga client password
 *   PAGA_HMAC_KEY         — the HMAC secret shown on your Paga dashboard
 *   PAGA_API_BASE         — https://beta.mypaga.com/paga-webservices/business-rest/secured  (test)
 *                            or https://www.mypaga.com/paga-webservices/business-rest/secured (live)
 *   PAGA_NOTIFICATION_URL — optional webhook URL Paga pings on status change
 *
 * Verify the exact endpoint names and field names against the current Paga
 * Business API docs before going live — the signing scheme (SHA-512 HMAC of
 * concatenated param values + HMAC key) is standard, but Paga's exact field
 * contract and endpoint path have evolved over time.
 */

interface InitiatePayload {
  amountNaira: number;
  email: string;
  name: string;
  phone: string;
  listingId: string;
  listingTitle: string;
  orderType: string;
  scheduledDate?: string;
  scheduledTime?: string;
}

const PRINCIPAL = process.env.PAGA_PRINCIPAL;
const CREDENTIALS = process.env.PAGA_CREDENTIALS;
const HMAC_KEY = process.env.PAGA_HMAC_KEY;
const API_BASE = process.env.PAGA_APL_BASE ?? process.env.PAGA_API_BASE ?? "https://beta.mypaga.com/paga-webservices/business-rest/secured";
const NOTIFY_URL = process.env.PAGA_NOTIFICATION_URL;

function sha512Hmac(message: string, key: string): string {
  return crypto.createHmac("sha512", key).update(message).digest("hex");
}

function makeReference(): string {
  return `KH-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  const payload = (await req.json()) as InitiatePayload;

  if (!PRINCIPAL || !CREDENTIALS || !HMAC_KEY) {
    return NextResponse.json(
      {
        error: "Paga is not configured on this deployment. Set PAGA_PRINCIPAL, PAGA_CREDENTIALS, and PAGA_HMAC_KEY in Vercel's env vars, then redeploy.",
      },
      { status: 503 }
    );
  }

  const reference = makeReference();
  const amount = Math.round(payload.amountNaira); // Paga works in naira units, not kobo

  // The Paga "paymentRequest" (invoice) endpoint expects these fields; the
  // hash is a SHA-512 HMAC of the concatenated values of the fields Paga
  // specifies for that endpoint, in the documented order, using HMAC_KEY.
  // See: https://developer.mypaga.com (Business API → Invoice / Payment Request).
  const body = {
    referenceNumber: reference,
    amount,
    currency: "NGN",
    payer: {
      name: payload.name,
      phoneNumber: payload.phone,
      email: payload.email,
    },
    payee: {
      name: "Kairos Homes",
    },
    expiryDateTimeUTC: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    isSuppressMessages: false,
    payerCollectionFeeShare: 0,
    recipientCollectionFeeShare: 1,
    isAllowPartialPayments: false,
    callBackUrl: NOTIFY_URL,
    paymentMethods: ["FUNDING_USSD", "BANK_TRANSFER", "PAGA"],
    displayMessage: `${payload.orderType} for ${payload.listingTitle}`,
  };

  // Hash input for the paymentRequest endpoint: referenceNumber + amount +
  // currency + payer.phoneNumber + payer.email + payee.name + hmacKey
  const hashInput =
    reference +
    amount +
    "NGN" +
    (payload.phone || "") +
    (payload.email || "") +
    "Kairos Homes" +
    HMAC_KEY;
  const hash = sha512Hmac(hashInput, HMAC_KEY);

  try {
    const pagaRes = await fetch(`${API_BASE}/paymentRequest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        principal: PRINCIPAL,
        credentials: CREDENTIALS,
        hash,
      },
      body: JSON.stringify(body),
    });

    const pagaJson = (await pagaRes.json().catch(() => ({}))) as {
      responseCode?: number;
      message?: string;
      invoiceNumber?: string;
      paymentUrl?: string;
      statusCode?: string;
    };

    if (!pagaRes.ok || (pagaJson.responseCode !== undefined && pagaJson.responseCode !== 0)) {
      console.error("[paga] paymentRequest failed:", pagaRes.status, pagaJson);
      return NextResponse.json(
        { error: pagaJson.message || `Paga returned ${pagaRes.status}` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      reference,
      paymentUrl: pagaJson.paymentUrl,
      instructions: pagaJson.paymentUrl
        ? undefined
        : {
            amount,
            note: `Pay ₦${amount.toLocaleString()} and quote reference ${reference}. Paga invoice: ${pagaJson.invoiceNumber ?? reference}.`,
          },
    });
  } catch (err) {
    console.error("[paga] network error:", err);
    return NextResponse.json({ error: "Could not reach Paga right now." }, { status: 502 });
  }
}
