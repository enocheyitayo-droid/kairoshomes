"use client";

import { Search } from "lucide-react";
import { Input, Select } from "@/components/ui/field";
import type { ListingStatus } from "@/lib/types";

export interface Filters {
  query: string;
  status: ListingStatus | "All";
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
    <div className="flex flex-col gap-4 rounded-2xl border border-hairline bg-surface-2 p-5 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <Input
          placeholder="Search by name or location..."
          className="pl-9"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
      </div>

      <Select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value as Filters["status"] })}
        className="sm:w-48"
      >
        <option value="All">All statuses</option>
        <option value="For Sale">For Sale</option>
        <option value="Featured">Featured</option>
        <option value="Under Contract">Under Contract</option>
        <option value="Sold">Sold</option>
      </Select>

      <Select
        value={String(filters.beds)}
        onChange={(e) =>
          onChange({ ...filters, beds: e.target.value === "Any" ? "Any" : Number(e.target.value) })
        }
        className="sm:w-36"
      >
        <option value="Any">Any beds</option>
        <option value="2">2+ beds</option>
        <option value="3">3+ beds</option>
        <option value="4">4+ beds</option>
        <option value="5">5+ beds</option>
      </Select>

      <Select
        value={filters.sort}
        onChange={(e) => onChange({ ...filters, sort: e.target.value as Filters["sort"] })}
        className="sm:w-48"
      >
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="popular">Most Popular</option>
      </Select>
    </div>
  );
}
