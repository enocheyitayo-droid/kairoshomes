-- Kairos Homes — bookings paid for through Paga Checkout.
--
-- Run this once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
-- It is safe to re-run: every statement is guarded.

create table if not exists public.bookings (
  reference        text primary key,

  listing_id       text        not null,
  listing_title    text        not null,
  order_type       text        not null,
  payment_method   text        not null,

  -- Amount in whole naira, as decided by the server (never by the browser).
  amount           bigint      not null check (amount > 0),
  currency         text        not null default 'NGN',

  status           text        not null default 'pending'
                     check (status in ('pending', 'paid', 'failed')),

  client_name      text        not null,
  client_email     text        not null,
  client_phone     text        not null,
  notes            text,
  scheduled_for    timestamptz not null,

  paga_status_code text,
  paid_at          timestamptz,
  created_at       timestamptz not null default now()
);

create index if not exists bookings_status_created_idx
  on public.bookings (status, created_at desc);

create index if not exists bookings_email_idx
  on public.bookings (client_email);

-- Row-level security on, with NO policies granting access to anon/authenticated.
--
-- This is deliberate. Every read and write in the app goes through the service
-- role (server-side only), which bypasses RLS. Leaving the table with RLS
-- enabled and no permissive policy means a leaked publishable/anon key cannot
-- read customers' names, emails, phone numbers or what they paid.
alter table public.bookings enable row level security;

-- If you later want admins to read bookings from the browser with their own
-- session instead of through a server route, replace the email below and
-- uncomment:
--
-- create policy "admins read bookings"
--   on public.bookings for select
--   to authenticated
--   using (auth.jwt() ->> 'email' = 'you@example.com');
