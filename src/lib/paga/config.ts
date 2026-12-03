import "server-only";

/**
 * Paga Checkout configuration.
 *
 * We use Paga's **Checkout** product (not the Business API, and not Collect's
 * `/paymentRequest`). The distinction matters:
 *
 *   - Business API  -> `principal` / `credentials` headers, IP allowlisting.
 *   - Collect API   -> Basic auth, but `/paymentRequest` hands back a one-time
 *                      *virtual account number*, not a page you can redirect to.
 *   - Checkout      -> a Paga-hosted payment page (card, transfer, USSD, wallet)
 *                      that we send the customer to and that redirects back.
 *
 * A booking flow wants the hosted page, so Checkout is the right product.
 *
 * Env vars (all server-only — none may ever carry a NEXT_PUBLIC_ prefix except
 * the site URL, which is public by nature):
 *
 *   PAGA_PUBLIC_KEY   -> Checkout `public_key` param, and the Basic-auth username
 *   PAGA_SECRET_KEY   -> the Basic-auth password used to verify a transaction
 *   PAGA_HASH_KEY     -> the key appended before SHA-512 hashing a notification
 *   PAGA_CHECKOUT_URL -> https://beta-checkout.paga.com (test)
 *                        https://checkout.paga.com      (live)
 *   PAGA_CURRENCY     -> defaults to NGN
 *   NEXT_PUBLIC_SITE_URL -> origin used to build the return and callback URLs
 */

export const PAGA_PUBLIC_KEY = process.env.PAGA_PUBLIC_KEY;
export const PAGA_SECRET_KEY = process.env.PAGA_SECRET_KEY;
export const PAGA_HASH_KEY = process.env.PAGA_HASH_KEY;
export const PAGA_CURRENCY = process.env.PAGA_CURRENCY ?? "NGN";

/** Base origin of Paga's checkout host, with any trailing slash removed. */
export const PAGA_CHECKOUT_BASE = (
  process.env.PAGA_CHECKOUT_URL ?? "https://beta-checkout.paga.com"
).replace(/\/+$/, "");

/**
 * True when every credential Checkout needs is present. Routes return 503 and
 * say what is missing rather than half-calling Paga with blank keys.
 */
export function isPagaConfigured(): boolean {
  return Boolean(PAGA_PUBLIC_KEY && PAGA_SECRET_KEY && PAGA_HASH_KEY);
}

/** Names of the credentials that are absent, for a precise 503 message. */
export function missingPagaVars(): string[] {
  const missing: string[] = [];
  if (!PAGA_PUBLIC_KEY) missing.push("PAGA_PUBLIC_KEY");
  if (!PAGA_SECRET_KEY) missing.push("PAGA_SECRET_KEY");
  if (!PAGA_HASH_KEY) missing.push("PAGA_HASH_KEY");
  return missing;
}

/** True when pointed at Paga's test host, so the UI can show a sandbox notice. */
export function isPagaSandbox(): boolean {
  return /beta|qa\d*/i.test(PAGA_CHECKOUT_BASE);
}

/**
 * Origin for building return/callback URLs. Paga must be able to reach the
 * callback, so on localhost the webhook will not arrive — see PAGA_SETUP.md.
 */
export function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
