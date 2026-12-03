"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { useKairosStore } from "@/lib/store";
import { slugify } from "@/lib/utils";
import { isSupabaseEnabled, uploadImage } from "@/lib/supabase";
import type { ArtVariant, Listing, ListingStatus } from "@/lib/types";

const ALL_AMENITIES = [
  "Hardwood floors",
  "Chef's kitchen",
  "Central heating & A/C",
  "In-unit laundry",
  "Walk-in closets",
  "Smart home",
  "Off-street parking",
  "Energy-efficient windows",
  "Private outdoor space",
];

const ALL_NEIGHBORHOOD = [
  "Top-rated schools",
  "Cafés nearby",
  "Parks within walking distance",
  "Shops & groceries",
];

const ART_OPTIONS: { value: ArtVariant; label: string }[] = [
  { value: "villa-dusk", label: "Villa at Dusk" },
  { value: "loft-twilight", label: "Industrial Loft, Twilight" },
  { value: "estate-amber", label: "Amber Estate" },
  { value: "coastal-glow", label: "Coastal Glow" },
];

const DEFAULT_ROOMS = [
  { key: "exterior", label: "Exterior" },
  { key: "living", label: "Living Room" },
  { key: "kitchen", label: "Kitchen" },
  { key: "primary-suite", label: "Primary Suite" },
  { key: "bath", label: "Bath" },
  { key: "closet", label: "Walk-in Closet" },
  { key: "office", label: "Study" },
  { key: "deck", label: "Deck" },
] as Listing["rooms"];

interface FormValues {
  title: string;
  slug: string;
  price: string;
  location: string;
  status: ListingStatus;
  featured: boolean;
  beds: string;
  baths: string;
  sqft: string;
  art: ArtVariant;
  image: string;
  badge: "" | "NEW" | "FEATURED";
  description: string;
  amenities: string[];
  neighborhood: string[];
}

function toFormValues(listing?: Listing): FormValues {
  if (!listing) {
    return {
      title: "",
      slug: "",
      price: "",
      location: "",
      status: "For Sale",
      featured: false,
      beds: "",
      baths: "",
      sqft: "",
      art: "villa-dusk",
      image: "",
      badge: "",
      description: "",
      amenities: [],
      neighborhood: [],
    };
  }
  return {
    title: listing.title,
    slug: listing.slug,
    price: String(listing.price),
    location: listing.location,
    status: listing.status,
    featured: listing.featured,
    beds: String(listing.beds),
    baths: String(listing.baths),
    sqft: String(listing.sqft),
    art: listing.art,
    image: listing.image ?? "",
    badge: listing.badge ?? "",
    description: listing.description,
    amenities: listing.amenities,
    neighborhood: listing.neighborhood,
  };
}

export function ListingFormModal({
  open,
  onClose,
  listing,
}: {
  open: boolean;
  onClose: () => void;
  listing?: Listing;
}) {
  const addListing = useKairosStore((s) => s.addListing);
  const updateListing = useKairosStore((s) => s.updateListing);
  const [values, setValues] = useState<FormValues>(() => toFormValues(listing));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setValues(toFormValues(listing));
      setUploadError(null);
    }
  }, [open, listing]);

  async function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadImage(file, "listings");
      setValues((v) => ({ ...v, image: url }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function toggleFrom(list: string[], value: string) {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: values.title,
      slug: values.slug || slugify(values.title),
      price: Number(values.price) || 0,
      location: values.location,
      status: values.status,
      featured: values.featured,
      beds: Number(values.beds) || 0,
      baths: Number(values.baths) || 0,
      sqft: Number(values.sqft) || 0,
      art: values.art,
      image: values.image.trim() || undefined,
      badge: values.badge || undefined,
      description: values.description,
      amenities: values.amenities,
      neighborhood: values.neighborhood,
      rooms: listing?.rooms ?? DEFAULT_ROOMS,
      likes: listing?.likes ?? 0,
    };

    if (listing) {
      updateListing(listing.id, payload);
    } else {
      addListing(payload);
    }
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-2xl" title="Listing form">
      <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-8">
        <h3 className="font-display text-2xl">{listing ? "Edit listing" : "Add new listing"}</h3>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label>Title</Label>
            <Input
              required
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
            />
          </div>
          <div>
            <Label>Slug</Label>
            <Input
              placeholder={slugify(values.title) || "auto-generated"}
              value={values.slug}
              onChange={(e) => setValues({ ...values, slug: e.target.value })}
            />
          </div>
          <div>
            <Label>Price (USD)</Label>
            <Input
              required
              type="number"
              min={0}
              value={values.price}
              onChange={(e) => setValues({ ...values, price: e.target.value })}
            />
          </div>
          <div>
            <Label>Location</Label>
            <Input
              required
              value={values.location}
              onChange={(e) => setValues({ ...values, location: e.target.value })}
            />
          </div>
          <div>
            <Label>Status</Label>
            <Select
              value={values.status}
              onChange={(e) => setValues({ ...values, status: e.target.value as ListingStatus })}
            >
              <option value="For Sale">For Sale</option>
              <option value="Featured">Featured</option>
              <option value="Under Contract">Under Contract</option>
              <option value="Sold">Sold</option>
            </Select>
          </div>
          <div>
            <Label>Badge</Label>
            <Select
              value={values.badge}
              onChange={(e) => setValues({ ...values, badge: e.target.value as FormValues["badge"] })}
            >
              <option value="">None</option>
              <option value="NEW">NEW</option>
              <option value="FEATURED">FEATURED</option>
            </Select>
          </div>
          <div>
            <Label>Beds</Label>
            <Input
              required
              type="number"
              min={0}
              value={values.beds}
              onChange={(e) => setValues({ ...values, beds: e.target.value })}
            />
          </div>
          <div>
            <Label>Baths</Label>
            <Input
              required
              type="number"
              min={0}
              value={values.baths}
              onChange={(e) => setValues({ ...values, baths: e.target.value })}
            />
          </div>
          <div>
            <Label>Sqft</Label>
            <Input
              required
              type="number"
              min={0}
              value={values.sqft}
              onChange={(e) => setValues({ ...values, sqft: e.target.value })}
            />
          </div>
          <div>
            <Label>Visual style (hero / gallery art)</Label>
            <Select
              value={values.art}
              onChange={(e) => setValues({ ...values, art: e.target.value as ArtVariant })}
            >
              {ART_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Cover photo</Label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex-1">
                <Input
                  placeholder="https://... or /images/listings/your-slug/cover.jpg"
                  value={values.image}
                  onChange={(e) => setValues({ ...values, image: e.target.value })}
                />
              </div>
              <div className="flex items-start gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFilePick}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? "Uploading…" : "Upload file"}
                </Button>
                {values.image && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setValues({ ...values, image: "" })}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
            {uploadError && <p className="mt-2 text-xs text-red-400">{uploadError}</p>}
            <p className="mt-1.5 text-xs text-ink-faint">
              {isSupabaseEnabled()
                ? "Uploads go to your Supabase Storage bucket (kairos-images) and the public URL is saved here."
                : "Supabase not configured — uploads are embedded locally for this browser only. Paste a real URL for anything you want visible to other visitors, or add Supabase keys to enable real uploads (see SUPABASE_SETUP.md)."}
            </p>
            <p className="mt-1 text-xs text-ink-faint">
              Fallback order if left blank: <code className="text-ink-muted">/public/images/listings/{values.slug || "your-slug"}/cover.jpg</code> → illustration.
            </p>
          </div>
        </div>

        <div className="mt-5">
          <Label>Description</Label>
          <Textarea
            required
            rows={4}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
          />
        </div>

        <div className="mt-5 flex items-center gap-2">
          <input
            id="featured"
            type="checkbox"
            checked={values.featured}
            onChange={(e) => setValues({ ...values, featured: e.target.checked })}
            className="h-4 w-4 accent-[var(--kh-accent)]"
          />
          <label htmlFor="featured" className="text-sm text-ink-muted">
            Show in homepage &ldquo;Featured Listings&rdquo;
          </label>
        </div>

        <div className="mt-6">
          <Label>Amenities</Label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ALL_AMENITIES.map((amenity) => (
              <label key={amenity} className="flex items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={values.amenities.includes(amenity)}
                  onChange={() =>
                    setValues({ ...values, amenities: toggleFrom(values.amenities, amenity) })
                  }
                  className="h-4 w-4 accent-[var(--kh-accent)]"
                />
                {amenity}
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Label>Neighborhood highlights</Label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ALL_NEIGHBORHOOD.map((item) => (
              <label key={item} className="flex items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={values.neighborhood.includes(item)}
                  onChange={() =>
                    setValues({ ...values, neighborhood: toggleFrom(values.neighborhood, item) })
                  }
                  className="h-4 w-4 accent-[var(--kh-accent)]"
                />
                {item}
              </label>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{listing ? "Save changes" : "Add listing"}</Button>
        </div>
      </form>
    </Modal>
  );
}
