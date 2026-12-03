import { NextResponse } from "next/server";

/**
 * GET /api/paga/callback?reference=...&status=...
 *
 * Paga redirects the customer here after they complete (or cancel) a payment
 * on its hosted checkout. Nothing authoritative happens here — the real
 * confirmation comes from the server-to-server webhook (/api/paga/webhook).
 *
 * This route just forwards the user back to the listings page with a status
 * query so the UI can show a friendly message.
 */

export async function GET(req: Request) {
  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? "unknown";
  const reference = url.searchParams.get("reference") ?? "";

  const redirectTo = new URL("/listings", url.origin);
  redirectTo.searchParams.set("paga_status", status);
  if (reference) redirectTo.searchParams.set("paga_ref", reference);
  return NextResponse.redirect(redirectTo);
}
