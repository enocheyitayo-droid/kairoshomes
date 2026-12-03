# Kairos Homes

A luxury real-estate marketing site, listings/booking flow, and management dashboard — built with Next.js 16 (App Router), Tailwind CSS v4, Framer Motion, and Zustand.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm start
```

## What's inside

- **Public site** (`/`) — hero, about, services, and featured listings, all theme-aware (Day/Night toggle in the header).
- **Listings** (`/listings`, `/listings/[slug]`) — searchable/filterable/sortable grid and a full property detail page with gallery, amenities, location, and a sticky booking card.
- **Booking flow** — viewing / reservation / offer requests, with a simulated Stripe-style checkout (no real payment is ever processed) that produces an order reference and transaction ID.
- **Journal** (`/journal`, `/journal/[slug]`) — editorial articles with related-posts.
- **Dashboard** (`/dashboard`) — KPIs, a Listings Manager (full CRUD, instantly reflected on the public site), Orders & Bookings (status management + detail drawer), and Payments (with CSV export).

## Data

All content (listings, journal posts, orders, payments) is seeded in `src/lib/seed-data.ts` and lives in a Zustand store (`src/lib/store.ts`) persisted to the browser's `localStorage`. There's no backend — everything you do in the dashboard (adding a listing, taking a booking) updates that local store immediately and persists across reloads in the same browser. To reset to the original seed data, clear site data / local storage for the domain.

## Notes on implementation choices

- Fonts are self-hosted via `@fontsource-variable` packages rather than `next/font/google`, so the app has no runtime dependency on Google Fonts.
- Property/room imagery defaults to an original SVG line-art illustration system (`src/components/illustrations/`), with a real-photo layer on top — see **Adding real photos** below.
- The logo (`src/components/brand/kairos-mark.tsx`) is an animated vector built from the Kairos Homes mark, reused for the header/footer logo, the `loading.tsx` route-transition state, and the one-time entrance splash on the homepage.
- The whole app is responsive, with distinct mobile layouts for the hero, listing/journal cards, and the dashboard (which collapses its sidebar into a horizontally-scrollable tab bar below the `md` breakpoint).

## Adding real photos

Every illustration (hero, listing cards, property gallery) can be replaced
with a real photo — by dropping a file into `public/images/...` with no code
changes, or by pasting a URL into a listing's "Photo URL" field in the
dashboard. Full instructions and exact file paths: **`public/images/README.md`**.

## Deploying

This is a standard Next.js app and deploys as-is to Vercel (`vercel deploy`) or any Node.js host that can run `next build && next start`.

## Supabase (optional — for real image uploads and cross-device data)

The app runs fully offline/local by default (all data in each browser's
localStorage). To enable real photo uploads and have your listings + journal
edits persist across browsers and devices, add two Supabase env vars and run
one SQL file. Step-by-step: **`SUPABASE_SETUP.md`**.
