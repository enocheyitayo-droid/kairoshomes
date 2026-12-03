"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/lib/auth/config";

/**
 * Supabase integration layer.
 *
 * Design goal: the app runs perfectly WITHOUT Supabase keys set — in that
 * case everything stays in the local zustand store exactly as it does today
 * (demo mode). The moment valid NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY env vars are configured (locally in
 * .env.local, or in Vercel's project env vars for a deployment), the app
 * switches to:
 *   - uploading real images to Supabase Storage (bucket: kairos-images) and
 *     using their public URLs, instead of embedding data: URLs in localStorage
 *   - persisting listings and journal posts to Postgres tables so edits
 *     survive across browsers / devices / deployments, instead of being
 *     per-browser
 *
 * No code changes needed to flip between modes — only env vars.
 */

const SUPABASE_ANON_KEY = SUPABASE_PUBLISHABLE_KEY;

export const IMAGE_BUCKET = "kairos-images";

let cachedClient: SupabaseClient | null = null;

export function isSupabaseEnabled(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseEnabled()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      auth: { persistSession: false },
    });
  }
  return cachedClient;
}

/**
 * Upload an image file and return a URL you can save as a listing's photo.
 *
 * With Supabase: uploads to the kairos-images storage bucket under
 * listings/<timestamp>-<safe-name>, returns the bucket's public URL.
 *
 * Without Supabase: converts the file to a data: URL in the browser. This
 * keeps the upload UX working in local demo mode — the data URL is embedded
 * in the listing record (which lives in localStorage), so no network needed.
 * Data URLs are big; if you're uploading several photos you'll bump into
 * browser localStorage limits — set Supabase keys to use real storage.
 */
export async function uploadImage(file: File, folder = "listings"): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) {
    // Local demo fallback: return a data: URL so the same code path works.
    return await fileToDataUrl(file);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${folder}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}
