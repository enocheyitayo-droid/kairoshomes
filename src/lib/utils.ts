import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Nigerian Naira — Intl's "NGN" symbol is "NGN" on some Node locales, so we
// swap in the proper ₦ sign to keep the display tight and recognisable.
const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number) {
  return nairaFormatter.format(value).replace("NGN", "₦").replace(/\s+/g, "");
}

/**
 * Compact numbers (likes, orders count, etc.) — not currency. Keeps the
 * "6.4K" style but uses the UK/NG locale so the thousand separator matches.
 */
export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-NG", { notation: "compact" }).format(value);
}

/** Compact currency variant for KPI tiles ("₦250M", "₦40M"). */
export function formatPriceCompact(value: number) {
  const compact = new Intl.NumberFormat("en-NG", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
  return `₦${compact}`;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

let counter = 0;
export function makeId(prefix: string) {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}`;
}

export function makeOrderReference() {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `KH-${rand}`;
}

export function makeTransactionId() {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `TXN-${rand}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function toCSV(rows: Record<string, string | number>[]) {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ];
  return lines.join("\n");
}

export function downloadCSV(filename: string, rows: Record<string, string | number>[]) {
  const csv = toCSV(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
