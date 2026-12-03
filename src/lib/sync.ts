"use client";

import { getSupabase, isSupabaseEnabled } from "./supabase";
import type { Listing, JournalPost } from "./types";

/**
 * Write-through + hydration layer between the zustand store and Supabase.
 *
 * All sync calls are fire-and-forget (errors are logged, never surfaced to the
 * user) — the local store is the source of truth for an in-progress session,
 * and Supabase is the durable mirror. This means edits always feel instant,
 * and a transient network blip never loses work.
 *
 * If Supabase isn't configured, every function here is a cheap no-op and the
 * app behaves exactly as if this file didn't exist.
 */

const LISTINGS_TABLE = "listings";
const JOURNAL_TABLE = "journal_posts";

/* ---------- hydration (called once on app mount) ---------- */

export async function hydrateFromSupabase(): Promise<{
  listings?: Listing[];
  journal?: JournalPost[];
}> {
  const supabase = getSupabase();
  if (!supabase) return {};

  try {
    const [listingsRes, journalRes] = await Promise.all([
      supabase.from(LISTINGS_TABLE).select("*").order("created_at", { ascending: false }),
      supabase.from(JOURNAL_TABLE).select("*").order("date", { ascending: false }),
    ]);

    const listings = (listingsRes.data ?? []).map(rowToListing);
    const journal = (journalRes.data ?? []).map(rowToJournal);
    return { listings, journal };
  } catch (err) {
    console.warn("[sync] hydrateFromSupabase failed:", err);
    return {};
  }
}

/* ---------- write-through ---------- */

export function syncListingUpsert(listing: Listing): void {
  if (!isSupabaseEnabled()) return;
  const supabase = getSupabase()!;
  supabase
    .from(LISTINGS_TABLE)
    .upsert(listingToRow(listing), { onConflict: "id" })
    .then(({ error }) => {
      if (error) console.warn("[sync] listing upsert failed:", error.message);
    });
}

export function syncListingDelete(id: string): void {
  if (!isSupabaseEnabled()) return;
  const supabase = getSupabase()!;
  supabase
    .from(LISTINGS_TABLE)
    .delete()
    .eq("id", id)
    .then(({ error }) => {
      if (error) console.warn("[sync] listing delete failed:", error.message);
    });
}

export function syncJournalUpsert(post: JournalPost): void {
  if (!isSupabaseEnabled()) return;
  const supabase = getSupabase()!;
  supabase
    .from(JOURNAL_TABLE)
    .upsert(journalToRow(post), { onConflict: "id" })
    .then(({ error }) => {
      if (error) console.warn("[sync] journal upsert failed:", error.message);
    });
}

export function syncJournalDelete(id: string): void {
  if (!isSupabaseEnabled()) return;
  const supabase = getSupabase()!;
  supabase
    .from(JOURNAL_TABLE)
    .delete()
    .eq("id", id)
    .then(({ error }) => {
      if (error) console.warn("[sync] journal delete failed:", error.message);
    });
}

/* ---------- row <-> object mappers ---------- */
// Postgres convention is snake_case; app uses camelCase.

type ListingRow = {
  id: string;
  slug: string;
  title: string;
  location: string;
  price: number;
  status: Listing["status"];
  listing_type: Listing["listingType"];
  property_type: Listing["propertyType"];
  featured: boolean;
  beds: number;
  baths: number;
  sqft: number;
  art: Listing["art"];
  image: string | null;
  photos: string[] | null;
  badge: Listing["badge"] | null;
  description: string;
  amenities: string[];
  neighborhood: string[];
  rooms: Listing["rooms"];
  likes: number;
  created_at: string;
};

function listingToRow(l: Listing): ListingRow {
  return {
    id: l.id,
    slug: l.slug,
    title: l.title,
    location: l.location,
    price: l.price,
    status: l.status,
    listing_type: l.listingType,
    property_type: l.propertyType,
    featured: l.featured,
    beds: l.beds,
    baths: l.baths,
    sqft: l.sqft,
    art: l.art,
    image: l.image ?? null,
    photos: l.photos ?? null,
    badge: l.badge ?? null,
    description: l.description,
    amenities: l.amenities,
    neighborhood: l.neighborhood,
    rooms: l.rooms,
    likes: l.likes,
    created_at: l.createdAt,
  };
}

function rowToListing(r: ListingRow): Listing {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    location: r.location,
    price: r.price,
    status: r.status,
    listingType: r.listing_type,
    propertyType: r.property_type,
    featured: r.featured,
    beds: r.beds,
    baths: r.baths,
    sqft: r.sqft,
    art: r.art,
    image: r.image ?? undefined,
    photos: r.photos ?? undefined,
    badge: r.badge ?? undefined,
    description: r.description,
    amenities: r.amenities ?? [],
    neighborhood: r.neighborhood ?? [],
    rooms: r.rooms ?? [],
    likes: r.likes ?? 0,
    createdAt: r.created_at,
  };
}

type JournalRow = {
  id: string;
  slug: string;
  title: string;
  category: JournalPost["category"];
  date: string;
  excerpt: string;
  body: string[];
  art: JournalPost["art"];
  read_minutes: number;
};

function journalToRow(p: JournalPost): JournalRow {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    date: p.date,
    excerpt: p.excerpt,
    body: p.body,
    art: p.art,
    read_minutes: p.readMinutes,
  };
}

function rowToJournal(r: JournalRow): JournalPost {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    date: r.date,
    excerpt: r.excerpt,
    body: r.body ?? [],
    art: r.art,
    readMinutes: r.read_minutes,
  };
}
