"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  ClipboardList,
  CreditCard,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { DashboardTab } from "./types";

const ITEMS: { key: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "listings", label: "Listings Manager", icon: Building2 },
  { key: "journal", label: "Journal Manager", icon: BookOpen },
  { key: "orders", label: "Orders & Bookings", icon: ClipboardList },
  { key: "payments", label: "Payments", icon: CreditCard },
];

export function DashboardSidebar({
  active,
  onChange,
}: {
  active: DashboardTab;
  onChange: (tab: DashboardTab) => void;
}) {
  return (
    <>
      {/* Desktop / tablet: fixed side column */}
      <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-hairline bg-surface-2 p-6 md:flex">
        <Logo />
        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active === item.key
                  ? "bg-accent text-accent-ink"
                  : "text-ink-muted hover:bg-surface-3 hover:text-ink"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-ink-muted hover:bg-surface-3 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Back to site
        </Link>
      </aside>

      {/* Mobile: top bar + horizontal scrollable tab strip */}
      <div className="sticky top-0 z-40 flex flex-col border-b border-hairline bg-surface-2 md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-3 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Site
            </Link>
          </div>
        </div>
        <nav className="kh-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
          {ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors",
                active === item.key
                  ? "border-accent/50 bg-accent text-accent-ink"
                  : "border-hairline text-ink-muted hover:text-ink"
              )}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
