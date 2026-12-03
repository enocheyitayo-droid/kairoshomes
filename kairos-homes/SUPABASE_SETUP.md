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
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-anon-key-here...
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
   - Name: `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Value: your anon key, Environments:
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
