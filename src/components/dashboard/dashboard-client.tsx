"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { OverviewTab } from "@/components/dashboard/overview-tab";
import { ListingsManager } from "@/components/dashboard/listings-manager";
import { OrdersTab } from "@/components/dashboard/orders-tab";
import { PaymentsTab } from "@/components/dashboard/payments-tab";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { DashboardTab } from "@/components/dashboard/types";
import type { BookingRow } from "@/lib/paga/bookings";

/**
 * Interactive dashboard shell — the existing layout, unchanged, with the
 * signed-in admin's email and a sign-out control added to the header.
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

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      <DashboardSidebar active={tab} onChange={setTab} />
      <div className="flex-1 overflow-x-hidden">
        <header className="flex items-center justify-between border-b border-hairline bg-surface-2/60 px-8 py-4 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-faint">Kairos Homes</p>
            <p className="font-display text-lg">Management Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-ink-faint sm:inline">{adminEmail}</span>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>
        <main className="p-8">
          {bookingsError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-hairline bg-surface-2 p-4"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              <div className="text-sm">
                <p className="font-medium">Real bookings could not be loaded.</p>
                <p className="mt-1 text-ink-muted">{bookingsError}</p>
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
