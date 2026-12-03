"use client";

import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Star, Search } from "lucide-react";
import { useKairosStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { ListingStatusBadge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import type { Listing, ListingStatus } from "@/lib/types";
import { ListingFormModal } from "./listing-form-modal";
import { cn } from "@/lib/utils";

export function ListingsManager() {
  const listings = useKairosStore((s) => s.listings);
  const deleteListing = useKairosStore((s) => s.deleteListing);
  const toggleFeatured = useKairosStore((s) => s.toggleFeatured);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ListingStatus | "All">("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Listing | undefined>(undefined);

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      const matchQuery =
        query.trim() === "" ||
        l.title.toLowerCase().includes(query.toLowerCase()) ||
        l.location.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === "All" || l.status === status;
      return matchQuery && matchStatus;
    });
  }, [listings, query, status]);

  function openAdd() {
    setEditing(undefined);
    setFormOpen(true);
  }

  function openEdit(listing: Listing) {
    setEditing(listing);
    setFormOpen(true);
  }

  function handleDelete(listing: Listing) {
    if (window.confirm(`Delete "${listing.title}"? This can't be undone.`)) {
      deleteListing(listing.id);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Listings Manager</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Changes here update the public site immediately.
          </p>
        </div>
        <Button onClick={openAdd} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" /> Add new listing
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <Input
            placeholder="Search listings..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as ListingStatus | "All")} className="sm:w-56">
          <option value="All">All statuses</option>
          <option value="For Sale">For Sale</option>
          <option value="Featured">Featured</option>
          <option value="Under Contract">Under Contract</option>
          <option value="Sold">Sold</option>
        </Select>
      </div>

      {/* Cards on phones and small tablets, the full table from lg up. */}
      <div className="mt-6 space-y-3 lg:hidden">
        {filtered.map((listing) => (
          <div key={listing.id} className="rounded-2xl border border-hairline bg-surface-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{listing.title}</p>
                <p className="truncate text-xs text-ink-muted">{listing.location}</p>
              </div>
              <ListingStatusBadge status={listing.status} />
            </div>

            <p className="mt-3 font-display text-lg">{formatPrice(listing.price)}</p>
            <p className="mt-1 text-xs text-ink-muted">
              {listing.beds} bd &middot; {listing.baths} ba &middot;{" "}
              {listing.sqft.toLocaleString()} sqft
            </p>

            <div className="mt-4 flex items-center gap-2 border-t border-hairline pt-3">
              <button
                onClick={() => toggleFeatured(listing.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                  listing.featured
                    ? "text-accent"
                    : "text-ink-faint hover:bg-surface-3 hover:text-ink"
                )}
              >
                <Star className="h-4 w-4" fill={listing.featured ? "currentColor" : "none"} />
                {listing.featured ? "Featured" : "Feature"}
              </button>
              <div className="ml-auto flex items-center gap-1">
                <button
                  onClick={() => openEdit(listing)}
                  aria-label={`Edit ${listing.title}`}
                  className="rounded-full p-2.5 text-ink-muted hover:bg-surface-3 hover:text-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(listing)}
                  aria-label={`Delete ${listing.title}`}
                  className="rounded-full p-2.5 text-ink-muted hover:bg-red-500/10 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-hairline bg-surface-2 px-5 py-10 text-center text-sm text-ink-muted">
            No listings match those filters.
          </p>
        )}
      </div>

      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-hairline lg:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface-3 text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-5 py-3">Listing</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Specs</th>
              <th className="px-5 py-3">Featured</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((listing) => (
              <tr key={listing.id} className="border-t border-hairline">
                <td className="px-5 py-4">
                  <p className="font-medium">{listing.title}</p>
                  <p className="text-xs text-ink-muted">{listing.location}</p>
                </td>
                <td className="px-5 py-4">{formatPrice(listing.price)}</td>
                <td className="px-5 py-4">
                  <ListingStatusBadge status={listing.status} />
                </td>
                <td className="px-5 py-4 text-xs text-ink-muted">
                  {listing.beds} bd &middot; {listing.baths} ba &middot; {listing.sqft.toLocaleString()} sqft
                </td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => toggleFeatured(listing.id)}
                    className={cn(
                      "rounded-full p-2 transition-colors",
                      listing.featured ? "text-accent" : "text-ink-faint hover:text-ink"
                    )}
                    title="Toggle featured on homepage"
                  >
                    <Star className="h-4 w-4" fill={listing.featured ? "currentColor" : "none"} />
                  </button>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(listing)}
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-3 hover:text-ink"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(listing)}
                      className="rounded-full p-2 text-ink-muted hover:bg-red-500/10 hover:text-red-500"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-ink-muted">
                  No listings match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ListingFormModal open={formOpen} onClose={() => setFormOpen(false)} listing={editing} />
    </div>
  );
}
