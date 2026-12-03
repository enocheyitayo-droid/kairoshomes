# Paga payments — setup and testing

Kairos Homes takes booking payments through **Paga Checkout**: a Paga-hosted
payment page that accepts card, bank transfer, USSD and Paga wallet. The
customer leaves the site, pays on Paga, and comes back.

This is deliberately *not* Paga's Business API (which uses `principal` /
`credentials` headers and IP allowlisting) and not Collect's `/paymentRequest`
(which returns a one-time virtual account number rather than a page you can
redirect someone to).

---

## 1. Environment variables

Put these in `.env.local` for local work, and in **Vercel → Project → Settings →
Environment Variables** for the deployed site. Never commit real values.

| Variable | What it is | Where it goes |
|---|---|---|
| `PAGA_PUBLIC_KEY` | Paga public key | Checkout `public_key`, and Basic-auth username |
| `PAGA_SECRET_KEY` | Paga secret key | Basic-auth password for verifying a transaction |
| `PAGA_HASH_KEY` | Paga hash key | Appended before SHA-512 hashing a notification |
| `PAGA_CHECKOUT_URL` | `https://beta-checkout.paga.com` (test) or `https://checkout.paga.com` (live) | Checkout host |
| `PAGA_CURRENCY` | `NGN` | Currency sent to Paga |
| `NEXT_PUBLIC_SITE_URL` | Your origin, no trailing slash | Builds the return and callback URLs |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key | Lets the webhook write without a user session |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | — |

None of the Paga keys may ever be given a `NEXT_PUBLIC_` prefix. A
`NEXT_PUBLIC_` variable is compiled into the JavaScript bundle and is readable
by anyone who opens the site.

## 2. Create the bookings table

Run `supabase/bookings.sql` once, in **Supabase → SQL Editor → New query**.

This table is not optional. Paga's webhook arrives as a bare server-to-server
POST — no browser, no session, no access to anyone's `localStorage` — so there
has to be a server-side record of what each payment reference was *for* before
the customer is sent to Paga. That record is also what Paga's reported amount
is checked against.

The table has row-level security enabled with no permissive policy, so a
leaked publishable key cannot read customers' names, emails, phones or
payments. All access goes through the service role, server-side only.

## 3. Register the callback URL

In your Paga merchant dashboard, set the Checkout notification/callback URL to:

```
https://<your-domain>/api/paga/notify
```

The code also passes `callback_url` per transaction, but setting it in the
dashboard too means a mis-set `NEXT_PUBLIC_SITE_URL` cannot silently lose
notifications.

---

## How the flow works

```
Customer fills the booking form
        │
        ▼
POST /api/paga/checkout          ← server decides the amount, records it pending
        │                          (the request body carries NO amount)
        ▼
redirect to Paga hosted page     ← customer pays with card / transfer / USSD
        │
        ├──────────────► POST /api/paga/notify   (server-to-server, authoritative)
        │                     verify hash → ask Paga → settle booking
        ▼
GET /api/paga/return             ← customer's browser comes back
        verify with Paga → settle if the webhook hasn't → redirect to
        /listings?payment=success|failed|pending
```

Two things make this safe to trust:

1. **The browser never states the amount.** `/api/paga/checkout` recomputes it
   from the listing and booking type in `src/lib/booking/pricing.ts`. Editing
   the request cannot change what is charged.
2. **Nothing is marked paid on a redirect alone.** Anyone can open
   `/api/paga/return?status_code=0`. Both the return route and the webhook call
   Paga's `/checkout/transaction/verify` with the secret key and compare the
   amount Paga reports against the amount recorded before the redirect.

Paga retries a notification up to three times. `settleBooking` only moves a
booking *out of* `pending`, in a single filtered UPDATE, so a replay is a no-op
rather than a double settlement.

---

## 4. Testing in the sandbox

Keep `PAGA_CHECKOUT_URL=https://beta-checkout.paga.com` and use your Paga
**test** keys.

### Test cards (Paga sandbox)

| Card | Expiry | CVV | Notes |
|---|---|---|---|
| `4187 4274 1556 4246` | 09/32 | 828 | 3DS; password `3310`, OTP `12345` |
| `4242 4242 4242 4242` | 09/32 | 812 | 3DS; OTP `12345` |
| `5531 8866 5214 2950` | 09/32 | 555 | Checkout page card |
| `5258 5859 2266 6506` | — | — | Always fails: "Insufficient funds" |

Use the failing card too — a payment integration that has only ever been tested
on the happy path is not tested.

### Local testing and the webhook

The redirect half works on `localhost`. The **webhook does not**: Paga cannot
reach `http://localhost:3000`. So locally you are testing
`/api/paga/return` only, and bookings settle on the browser's return.

To test the webhook locally, expose your dev server and point
`NEXT_PUBLIC_SITE_URL` at the public URL:

```bash
npx localtunnel --port 3000       # or: ngrok http 3000
```

Otherwise, test the webhook on a Vercel preview deployment, where the URL is
already public.

### Walking through it

1. `npm run dev`, open a listing, click through to book.
2. Choose a booking type and submit the form.
3. On the review step, press **Pay … with Paga**.
4. Confirm you land on `beta-checkout.paga.com` and that the amount shown
   matches the amount on the review step.
5. Pay with a test card above.
6. Confirm you return to `/listings?payment=success&ref=KH-…` and see the
   banner.
7. In Supabase, check the `bookings` row: `status` should be `paid`, with a
   `paid_at` timestamp and `paga_status_code` of `0`.
8. Repeat with the failing card and confirm `status` becomes `failed` and
   nothing reports success.

### Checking the guards actually hold

Worth doing once, because these are the failure modes that cost real money:

- Open `/listings?payment=success&ref=KH-FAKE` directly. You should get the
  "could not match that payment" banner, and no booking should change.
- `POST /api/paga/notify` with a made-up JSON body. Expect **401 Invalid hash**.
- Add an `amount` field to the `/api/paga/checkout` request body. It should be
  ignored entirely — the Paga page must still show the server's figure.

---

## Known gaps

These are real and worth deciding on before taking live payments:

- **Only seeded listings can be paid for.** Listings created in the dashboard
  live in the browser's `localStorage`, so the server cannot price them and
  `/api/paga/checkout` refuses them with "That property cannot be booked online
  yet." Fixing this properly means moving listings into Supabase.
- **The dashboard does not read the `bookings` table.** Its orders and payments
  tabs still read the local store, so real paid bookings land in Supabase but
  do not yet appear in the dashboard.
- **No email confirmation.** The success banner tells the customer they will
  hear from the team; nothing sends that mail yet.
- **Booking amounts are placeholders.** The walkthrough fee is ₦25,000 and the
  deposits are 1% / 1.5% of asking price, set in
  `src/lib/booking/pricing.ts`. These were carried over from the old dollar
  figures and are a business decision, not a technical one — change them there.
