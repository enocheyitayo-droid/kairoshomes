"use client";

import { Search } from "lucide-react";
import { Input, Select } from "@/components/ui/field";
import {
  ALL_LISTING_STATUSES,
  ALL_LISTING_TYPES,
  ALL_PROPERTY_TYPES,
  type ListingStatus,
  type ListingType,
  type PropertyType,
} from "@/lib/types";

export interface Filters {
  query: string;
  status: ListingStatus | "All";
  listingType: ListingType | "All";
  propertyType: PropertyType | "All";
  beds: number | "Any";
  sort: "newest" | "price-asc" | "price-desc" | "popular";
}

export function ListingFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-hairline bg-surface-2 p-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <Input
          placeholder="Search by name or location..."
          className="pl-9"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Select
          value={filters.listingType}
          onChange={(e) => onChange({ ...filters, listingType: e.target.value as Filters["listingType"] })}
        >
          <option value="All">Buy / Rent / Short Let</option>
          {ALL_LISTING_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>

        <Select
          value={filters.propertyType}
          onChange={(e) => onChange({ ...filters, propertyType: e.target.value as Filters["propertyType"] })}
        >
          <option value="All">Any property type</option>
          {ALL_PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>

        <Select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as Filters["status"] })}
        >
          <option value="All">All statuses</option>
          {ALL_LISTING_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>

        <Select
          value={String(filters.beds)}
          onChange={(e) =>
            onChange({ ...filters, beds: e.target.value === "Any" ? "Any" : Number(e.target.value) })
          }
        >
          <option value="Any">Any beds</option>
          <option value="1">1+ beds</option>
          <option value="2">2+ beds</option>
          <option value="3">3+ beds</option>
          <option value="4">4+ beds</option>
          <option value="5">5+ beds</option>
        </Select>

        <Select
          value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value as Filters["sort"] })}
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </Select>
      </div>
    </div>
  );
}
