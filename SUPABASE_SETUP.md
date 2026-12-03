# Supabase setup — exact order

Follow these steps in order. The site keeps working the whole time you're
setting this up — Supabase only activates once both env vars are set.

Total time: ~5 minutes.

---

## 1. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and sign in
   (sign up with GitHub if you don't have an account — it's free for small
   projects).
2. Click **New project**. Pick an organization, name it `kairos-homes`, set a
   strong database password (save it somewhere), pick a region close to you
   (e.g. `West EU (Ireland)` or `West US`), and click **Create new project**.
3. Wait ~1 minute for it to finish provisioning.

## 2. Run the schema SQL

1. In your new project, open the left sidebar → **SQL Editor**.
2. Click **+ New query**.
3. Open `supabase/schema.sql` from this repo, copy its entire contents, paste
   it into the SQL Editor, and click **Run** (bottom-right, or ⌘/Ctrl + Enter).
4. You should see a green "Success. No rows returned" message. Done — the
   `listings` table, `journal_posts` table, `kairos-images` storage bucket,
   and all RLS policies now exist.

## 3. Grab your keys

1. Left sidebar → **Project Settings** (gear icon at bottom) → **API**.
2. You'll see two things you need:
   - **Project URL** — looks like `https://xxxxxxxxxxxx.supabase.co`
   - **Project API keys → `anon` `public`** — a long `eyJhbGc...` string.
   Both are safe to expose publicly; they're designed for browser use.

## 4a. Wire it locally (optional, but recommended for testing first)

1. In the project root (next to `package.json`), create a file named
   `.env.local` (note the leading dot).
2. Paste this, filling in your two values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...your-publishable-key-here...
   ```

3. Restart your dev server (`npm run dev` — kill it with Ctrl+C and start again;
   env vars are loaded once at startup).
4. Open `http://localhost:3000/dashboard`, edit a listing, upload a photo. The
   photo now goes to Supabase Storage (not a localStorage data URL), and the
   edit is written to your `listings` table. You can verify in the Supabase
   dashboard → **Table Editor** → `listings`.

## 4b. Wire it on Vercel (the live site)

1. [Vercel dashboard](https://vercel.com/dashboard) → your `kairoshomes`
   project → **Settings** → **Environment Variables**.
2. Add both variables, one at a time:
   - Name: `NEXT_PUBLIC_SUPABASE_URL`, Value: your project URL, Environments:
     check all three (Production, Preview, Development), click **Save**.
   - Name: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, Value: your publishable (anon) key, Environments:
     all three, **Save**.
3. **Important:** env var changes do NOT retroactively redeploy. Go to
   **Deployments** → open the latest one → three-dot menu → **Redeploy**.

## 5. When to push to GitHub

Short answer: **push now, before any of the above, and after any code change
later** — none of the Supabase setup above touches the code or needs a
redeploy to take effect (step 4b triggers one, but that's a settings-only
redeploy, not a code push).

Specifically, push to GitHub (and let Vercel auto-deploy) in these cases:

| You did this                                      | Push? |
|---------------------------------------------------|-------|
| Replaced your repo with the new `kairos-homes.zip`| ✅ Yes |
| Created a Supabase project / ran schema.sql       | ❌ No  |
| Added env vars in Vercel                          | ❌ No (but **do** manually redeploy once, step 4b) |
| Edited a listing or journal post in the dashboard | ❌ No — that saves to Supabase / localStorage, not the repo |
| Dropped a file into `/public/images/...`          | ✅ Yes |
| Edited any `.ts`/`.tsx` file                      | ✅ Yes |

Standard push flow once your local folder is set up as a git repo pointing at
`enocheyitayo-droid/kairoshomes`:

```bash
git add .
git commit -m "describe what changed"
git push
```

Vercel will see the push and deploy automatically within ~1 minute.

## 6. How to tell which mode you're in

- **Dashboard → Listings Manager → Edit any listing** — look under the Cover
  Photo field. It says one of:
  - *"Uploads go to your Supabase Storage bucket..."* → Supabase mode is active.
  - *"Supabase not configured — uploads are embedded locally..."* → still in
    demo mode. Env vars aren't loaded (check spelling / restart server /
    redeploy).

## 7. Going back to demo mode

Just remove the two env vars (locally: delete `.env.local`; on Vercel:
Settings → Environment Variables → delete both, then Redeploy). The app
reverts to localStorage-only behavior, nothing breaks, your Supabase data
stays put for whenever you flip it back on.

---

---

## Dashboard admin login

`/dashboard` is protected by **real Supabase Auth** (email + password). There
is no password environment variable: the password lives in Supabase, is
hashed there, and is never shipped to the browser.

### 1. Create your admin user

In your Supabase dashboard: **Authentication -> Users -> Add user**.

- Enter the admin email and a strong password.
- Tick **Auto Confirm User** (otherwise the account cannot sign in until the
  confirmation email is clicked).

### 2. Lock the dashboard to that address

Add this env var locally in `.env.local` and on Vercel:

```
ADMIN_EMAILS=you@yourdomain.com
```

Comma-separate to allow several admins. It is **server-only** -- do not give
it a `NEXT_PUBLIC_` prefix, or the list leaks into the browser bundle.

> If `ADMIN_EMAILS` is left blank, **any** authenticated Supabase user can
> open the dashboard. Set it before enabling public sign-ups of any kind.

### 3. Sign in

Go to `/dashboard`. You are redirected to `/login`, you sign in, and you land
back on the dashboard. "Sign out" is in the dashboard header.

### How it is enforced

- `src/proxy.ts` refreshes the session cookie and bounces signed-out visitors
  early (an optimistic check, per the Next.js auth guide).
- `src/lib/auth/dal.ts` makes the real decision with `supabase.auth.getUser()`,
  which revalidates the token against Supabase on every render, then checks
  the `ADMIN_EMAILS` allowlist.
- The check runs in `app/dashboard/page.tsx` (a Server Component), **not** in
  a layout -- layouts do not re-render on navigation and cannot stop child
  segments from rendering.
- Sessions are httpOnly cookies, so the token is not readable from JavaScript.

### Recommended next step

Tighten the RLS write policies in `supabase/schema.sql` to `TO authenticated`
only, so the database rejects writes from anyone who is not signed in. The
template is at the bottom of that file.

---

## Paga (Nigerian payment processing)

The booking modal has two modes:

- **Demo mode (default)** — a simulated card form creates a local order +
  payment record. Clickable end-to-end without an account.
- **Paga mode** — a real server-signed Paga payment flow supporting bank
  transfer, USSD, and the Paga wallet, with the same order + payment record
  on success and a webhook-driven confirmation path.

Unlike Paystack's inline popup, Paga's integration is **server-signed**: no
secret keys ever ship to the browser. The project already includes three API
routes (`/api/paga/initiate`, `/api/paga/callback`, `/api/paga/webhook`) that
do the signing, redirect, and status reconciliation on the server.

### Setup

1. Create a Paga Business account at
   [paga.com](https://paga.com) and get test credentials from the Paga
   Developer dashboard (`beta.mypaga.com`). You'll need three things:
   - **Client principal** (your public client ID)
   - **Client credentials** (your client password)
   - **HMAC secret key** (used to sign every request)
2. In Vercel → Settings → Environment Variables, add these **server-only**
   vars (don't prefix with `NEXT_PUBLIC_`):
   ```
   PAGA_PRINCIPAL=<your-principal>
   PAGA_CREDENTIALS=<your-credentials>
   PAGA_HMAC_KEY=<your-hmac-secret>
   PAGA_API_BASE=https://beta.mypaga.com/paga-webservices/business-rest/secured
   PAGA_NOTIFICATION_URL=https://<your-site>.vercel.app/api/paga/webhook
   ```
3. Add the one public flag that turns on the UI:
   ```
   NEXT_PUBLIC_PAGA_ENABLED=true
   ```
4. In your Paga dashboard, register the webhook URL
   `https://<your-site>.vercel.app/api/paga/webhook` so Paga pings your
   server when a payment completes.
5. Redeploy. The "Continue to payment" button now says **"Pay with Paga"**.

### What happens when a customer pays

1. They fill in the booking form.
2. Clicking **Pay with Paga** calls `/api/paga/initiate`, which signs the
   request with your HMAC key and asks Paga to create a payment request.
3. Paga returns either (a) a hosted checkout URL (the customer is redirected
   to Paga's page), or (b) bank-transfer / USSD instructions (the customer
   gets a reference number and account to pay to).
4. When the customer pays, Paga calls your `/api/paga/webhook` endpoint with
   a signed payload. That endpoint verifies the signature and marks the
   payment as Paid in the database.

### Before going live
- The webhook currently **logs** verified payments but doesn't update
  Supabase yet (needs `SUPABASE_SERVICE_ROLE_KEY` to bypass RLS on behalf
  of the webhook — a webhook has no user session). Add that env var, then
  uncomment the TODO block in `src/app/api/paga/webhook/route.ts`.
- Test the full round-trip with Paga's test credentials and a small amount
  BEFORE switching `PAGA_API_BASE` from `beta.mypaga.com` to
  `www.mypaga.com` (live).
- Double-check the field names and signing scheme in
  `src/app/api/paga/initiate/route.ts` against your current Paga Business API
  docs — Paga has evolved the exact contract over time, and the scaffold
  uses the paymentRequest / invoice endpoint pattern.

---

## What gets synced vs. stays local

| Data                              | Where it lives        | Why |
|-----------------------------------|-----------------------|-----|
| Listings (CRUD, featured toggle)  | Supabase + localStorage | Shared across visitors once Supabase is on |
| Journal posts (CRUD)              | Supabase + localStorage | Same |
| Uploaded photos                   | Supabase Storage      | Real file hosting |
| Orders / bookings / payments      | localStorage only     | Per-browser demo data; add tables + sync later if you need shared order history |

The local store is the source of truth within a session (so edits feel
instant); Supabase is the durable mirror. This also means a Supabase outage
doesn't break the dashboard — you keep working, and sync resumes on the next
successful write.
