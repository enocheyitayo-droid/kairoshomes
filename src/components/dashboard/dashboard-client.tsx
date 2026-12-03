"use client";

import { useState } from "react";
import { TriangleAlert, Menu } from "lucide-react";
import { DashboardSidebar, DashboardMobileNav } from "@/components/dashboard/sidebar";
import { OverviewTab } from "@/components/dashboard/overview-tab";
import { ListingsManager } from "@/components/dashboard/listings-manager";
import { OrdersTab } from "@/components/dashboard/orders-tab";
import { PaymentsTab } from "@/components/dashboard/payments-tab";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { DashboardTab } from "@/components/dashboard/types";
import type { BookingRow } from "@/lib/paga/bookings";

/**
 * Interactive dashboard shell.
 *
 * Layout is a two-column split on large screens and a single column with a
 * slide-over navigation below `lg`, so the whole panel is usable on a phone.
 *
 * Rendering is gated by app/dashboard/page.tsx, which calls requireAdmin()
 * on the server before this component is sent to the browser.
 */
export function DashboardClient({
  adminEmail,
  bookings,
  bookingsError,
}: {
  adminEmail: string;
  /** Real Paga bookings, read on the server and passed in as props. */
  bookings: BookingRow[];
  /** Set when those bookings could not be read, so the tabs can say why. */
  bookingsError: string | null;
}) {
  const [tab, setTab] = useState<DashboardTab>("overview");
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      <DashboardSidebar active={tab} onChange={setTab} />
      <DashboardMobileNav
        open={navOpen}
        onClose={() => setNavOpen(false)}
        active={tab}
        onChange={setTab}
      />

      {/* min-w-0 lets the flex child actually shrink, so a wide table inside
          scrolls within its own box instead of stretching the whole page. */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-hairline bg-surface-2/80 px-4 py-3 backdrop-blur sm:px-6 sm:py-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
              className="-ml-1 rounded-xl p-2 text-ink-muted hover:bg-surface-3 hover:text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-ink-faint">Kairos Homes</p>
              <p className="truncate font-display text-base sm:text-lg">Management Dashboard</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <span className="hidden max-w-[14rem] truncate text-xs text-ink-faint lg:inline">
              {adminEmail}
            </span>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {bookingsError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-hairline bg-surface-2 p-4"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              <div className="min-w-0 text-sm">
                <p className="font-medium">Real bookings could not be loaded.</p>
                <p className="mt-1 break-words text-ink-muted">{bookingsError}</p>
                <p className="mt-1 text-xs text-ink-faint">
                  Everything below is seeded demo data until this is fixed.
                </p>
              </div>
            </div>
          )}
          {tab === "overview" && <OverviewTab onNavigate={setTab} bookings={bookings} />}
          {tab === "listings" && <ListingsManager />}
          {tab === "orders" && <OrdersTab bookings={bookings} />}
          {tab === "payments" && <PaymentsTab bookings={bookings} />}
        </main>
      </div>
    </div>
  );
}
