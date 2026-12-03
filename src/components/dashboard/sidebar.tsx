"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  CreditCard,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";
import type { DashboardTab } from "./types";

const ITEMS: { key: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "listings", label: "Listings Manager", icon: Building2 },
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
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-hairline bg-surface-2 p-6">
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
  );
}
