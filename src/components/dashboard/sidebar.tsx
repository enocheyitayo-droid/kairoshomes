"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  CreditCard,
  ArrowLeft,
  X,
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

/**
 * The navigation itself, with no opinion about where it sits. It is rendered
 * twice: once as a permanent column on large screens, once inside the mobile
 * slide-over below. Keeping one copy of the list means the two can never drift
 * apart.
 */
function SidebarNav({
  active,
  onChange,
  onNavigate,
}: {
  active: DashboardTab;
  onChange: (tab: DashboardTab) => void;
  /** Called after a choice, so the mobile panel can close itself. */
  onNavigate?: () => void;
}) {
  return (
    <>
      <nav className="mt-8 flex flex-1 flex-col gap-1 lg:mt-10">
        {ITEMS.map((item) => (
          <button
            key={item.key}
            onClick={() => {
              onChange(item.key);
              onNavigate?.();
            }}
            className={cn(
              // min-h-11 keeps every row at a comfortable thumb target on a
              // phone; it is already taller than that on a desktop pointer.
              "flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active === item.key
                ? "bg-accent text-accent-ink"
                : "text-ink-muted hover:bg-surface-3 hover:text-ink"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </button>
        ))}
      </nav>
      <Link
        href="/"
        className="flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-ink-muted hover:bg-surface-3 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to site
      </Link>
    </>
  );
}

/** The permanent column. Hidden below `lg`, where the slide-over takes over. */
export function DashboardSidebar({
  active,
  onChange,
}: {
  active: DashboardTab;
  onChange: (tab: DashboardTab) => void;
}) {
  return (
    <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-hairline bg-surface-2 p-6 lg:flex">
      <Logo />
      <SidebarNav active={active} onChange={onChange} />
    </aside>
  );
}

/**
 * The same navigation as a slide-over, for phones and small tablets. It is
 * only mounted while open, and only reachable below `lg` — the trigger button
 * in the dashboard header is itself hidden at that width.
 */
export function DashboardMobileNav({
  open,
  onClose,
  active,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  active: DashboardTab;
  onChange: (tab: DashboardTab) => void;
}) {
  // Escape closes it, and the page behind it does not scroll while it is up.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] as const }}
            className="absolute left-0 top-0 flex h-full w-[17rem] max-w-[85vw] flex-col border-r border-hairline bg-surface-2 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <Logo />
              <button
                onClick={onClose}
                aria-label="Close navigation"
                className="-mr-2 -mt-1 rounded-full p-2 text-ink-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarNav active={active} onChange={onChange} onNavigate={onClose} />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
