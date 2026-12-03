-- ============================================================================
-- Kairos Homes — Supabase schema
-- ============================================================================
--
-- Run this entire file ONCE in your Supabase project:
--   Dashboard  →  SQL Editor  →  + New query  →  paste  →  Run.
--
-- It is idempotent: re-running it is safe (uses "IF NOT EXISTS" / "ON CONFLICT
-- DO NOTHING" everywhere), so if you need to re-apply after tweaking, you can.
--
-- What this sets up:
--   1. `listings`        table — one row per property
--   2. `journal_posts`   table — one row per article
--   3. `kairos-images`   storage bucket — public, for property/hero photos
--   4. Row Level Security policies — the Kairos Homes dashboard is an
--      admin-only area in your deployment (anyone who knows /dashboard can
--      currently edit). The RLS policies below mirror that: public read for
--      the site, public write for the demo. When you add real auth, tighten
--      the write policies (template at the bottom of this file).
--
-- ============================================================================


-- 1. LISTINGS -----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.listings (
  id             TEXT        PRIMARY KEY,
  slug           TEXT        UNIQUE NOT NULL,
  title          TEXT        NOT NULL,
  location       TEXT        NOT NULL,
  price          BIGINT      NOT NULL,
  status         TEXT        NOT NULL,
  listing_type   TEXT        NOT NULL DEFAULT 'For Sale',
  property_type  TEXT        NOT NULL DEFAULT 'Apartment',
  featured       BOOLEAN     NOT NULL DEFAULT false,
  beds           INTEGER     NOT NULL DEFAULT 0,
  baths          INTEGER     NOT NULL DEFAULT 0,
  sqft           INTEGER     NOT NULL DEFAULT 0,
  art            TEXT        NOT NULL,
  image          TEXT,
  photos         JSONB,
  badge          TEXT,
  description    TEXT        NOT NULL DEFAULT '',
  amenities      JSONB       NOT NULL DEFAULT '[]'::jsonb,
  neighborhood   JSONB       NOT NULL DEFAULT '[]'::jsonb,
  rooms          JSONB       NOT NULL DEFAULT '[]'::jsonb,
  likes          INTEGER     NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Re-applying the schema on an older project? Add the columns added later.
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS listing_type  TEXT NOT NULL DEFAULT 'For Sale';
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS property_type TEXT NOT NULL DEFAULT 'Apartment';
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS photos        JSONB;

CREATE INDEX IF NOT EXISTS listings_created_at_idx ON public.listings (created_at DESC);
CREATE INDEX IF NOT EXISTS listings_status_idx     ON public.listings (status);


-- 2. JOURNAL POSTS ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.journal_posts (
  id            TEXT        PRIMARY KEY,
  slug          TEXT        UNIQUE NOT NULL,
  title         TEXT        NOT NULL,
  category      TEXT        NOT NULL,
  date          TIMESTAMPTZ NOT NULL DEFAULT now(),
  excerpt       TEXT        NOT NULL DEFAULT '',
  body          JSONB       NOT NULL DEFAULT '[]'::jsonb,
  art           TEXT        NOT NULL,
  read_minutes  INTEGER     NOT NULL DEFAULT 5
);

CREATE INDEX IF NOT EXISTS journal_posts_date_idx     ON public.journal_posts (date DESC);
CREATE INDEX IF NOT EXISTS journal_posts_category_idx ON public.journal_posts (category);


-- 3. STORAGE BUCKET for uploaded photos ---------------------------------------
-- The dashboard's "Upload file" button writes to this bucket; the public URL
-- is saved into listings.image.

INSERT INTO storage.buckets (id, name, public)
VALUES ('kairos-images', 'kairos-images', true)
ON CONFLICT (id) DO NOTHING;


-- 4. ROW LEVEL SECURITY (RLS) -------------------------------------------------
-- Enable RLS on both tables, then open policies that mirror the current
-- "anyone-with-the-link-can-edit" demo dashboard. When you add real auth,
-- replace these with the tightened template at the bottom of this file.

ALTER TABLE public.listings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;

-- Listings: public read, public write.
DROP POLICY IF EXISTS "listings read for everyone"  ON public.listings;
DROP POLICY IF EXISTS "listings write for everyone" ON public.listings;
CREATE POLICY "listings read for everyone"
  ON public.listings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "listings write for everyone"
  ON public.listings FOR ALL    TO anon, authenticated USING (true) WITH CHECK (true);

-- Journal posts: public read, public write.
DROP POLICY IF EXISTS "journal read for everyone"  ON public.journal_posts;
DROP POLICY IF EXISTS "journal write for everyone" ON public.journal_posts;
CREATE POLICY "journal read for everyone"
  ON public.journal_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "journal write for everyone"
  ON public.journal_posts FOR ALL    TO anon, authenticated USING (true) WITH CHECK (true);

-- Storage: public read of the kairos-images bucket, public write to it.
DROP POLICY IF EXISTS "kairos-images public read"  ON storage.objects;
DROP POLICY IF EXISTS "kairos-images public write" ON storage.objects;
CREATE POLICY "kairos-images public read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'kairos-images');
CREATE POLICY "kairos-images public write"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'kairos-images');


-- ============================================================================
-- OPTIONAL: tighten writes once you add auth
-- ============================================================================
-- When you wire up Supabase Auth (email/password, magic link, OAuth, ...)
-- and make the /dashboard route require a signed-in admin, replace the four
-- "write for everyone" policies above with these authenticated-only versions:
--
--   DROP POLICY "listings write for everyone" ON public.listings;
--   CREATE POLICY "listings write for admins"
--     ON public.listings FOR ALL TO authenticated
--     USING (true) WITH CHECK (true);
--
--   DROP POLICY "journal write for everyone" ON public.journal_posts;
--   CREATE POLICY "journal write for admins"
--     ON public.journal_posts FOR ALL TO authenticated
--     USING (true) WITH CHECK (true);
--
--   DROP POLICY "kairos-images public write" ON storage.objects;
--   CREATE POLICY "kairos-images admin write"
--     ON storage.objects FOR INSERT TO authenticated
--     WITH CHECK (bucket_id = 'kairos-images');
--
-- (You can further restrict by email domain, user_id column, etc. — see
--  https://supabase.com/docs/guides/database/postgres/row-level-security )
-- ============================================================================
