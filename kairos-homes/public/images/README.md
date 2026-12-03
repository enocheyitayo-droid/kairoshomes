# Adding real photos

Every listing, the gallery, and the homepage hero currently render original
hand-drawn illustrations. You can swap any of them for real photos — no code
changes required — in either of two ways:

## 1. Drop files in (easiest)

Add image files at these exact paths and they'll be picked up automatically
the next time the page loads:

```
public/images/hero.jpg                                  → homepage hero
public/images/listings/<slug>/cover.jpg                 → listing card + property hero
public/images/listings/<slug>/rooms/<room-key>.jpg       → one photo per gallery room
```

`<slug>` is the listing's URL slug (e.g. `sunset-vista`, `marina-loft`).
`<room-key>` is one of: `exterior`, `living`, `kitchen`, `primary-suite`,
`bath`, `closet`, `office`, `deck` (only the rooms a given listing actually
has need a file).

Example for the "Sunset Vista" listing:

```
public/images/listings/sunset-vista/cover.jpg
public/images/listings/sunset-vista/rooms/exterior.jpg
public/images/listings/sunset-vista/rooms/living.jpg
public/images/listings/sunset-vista/rooms/kitchen.jpg
...
```

If a file is missing for a given listing/room, the illustration is shown
instead — nothing breaks, and you can add photos one listing at a time.

## 2. Paste a URL in the dashboard (flexible)

Open **Dashboard → Listings Manager → Edit** on any listing and paste a link
into the new **"Photo URL"** field (any hosted image URL works — your own
site, a CDN, etc.). This overrides the conventional file path above for that
listing's card and property-page hero image. Room-by-room gallery photos are
still picked up via the file-drop convention in option 1.

## Image tips

- Landscape photos, roughly 1600×1000px (4:3) for covers/cards and
  1600×900px (16:9) for gallery rooms, look best — they're cropped to fill
  their containers either way.
- JPG or WebP at ~80% quality keeps file size reasonable.
- This folder currently contains no sample photos (an automated build
  environment can't fetch stock photos from external sites) — that's
  expected; the illustrations are the default until you add your own.
