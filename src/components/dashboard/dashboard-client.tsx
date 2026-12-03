"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { OverviewTab } from "@/components/dashboard/overview-tab";
import { ListingsManager } from "@/components/dashboard/listings-manager";
import { JournalManager } from "@/components/dashboard/journal-manager";
import { OrdersTab } from "@/components/dashboard/orders-tab";
import { PaymentsTab } from "@/components/dashboard/payments-tab";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { DashboardTab } from "@/components/dashboard/types";

/**
 * Interactive shell for the dashboard. Rendering is gated by the Server
 * Component in app/dashboard/page.tsx, which calls requireAdmin() before this
 * component is ever sent to the browser.
 */
export function DashboardClient({ adminEmail }: { adminEmail: string }) {
  const [tab, setTab] = useState<DashboardTab>("overview");

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink md:flex-row">
      <DashboardSidebar active={tab} onChange={setTab} />
      <div className="min-w-0 flex-1 overflow-x-hidden">
        <header className="hidden items-center justify-between border-b border-hairline bg-surface-2/60 px-8 py-4 backdrop-blur md:flex">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-faint">Kairos Homes</p>
            <p className="font-display text-lg">Management Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-ink-faint">{adminEmail}</span>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>

        {/* Mobile: the sidebar drawer holds navigation, so surface sign-out here */}
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3 md:hidden">
          <span className="truncate text-xs text-ink-faint">{adminEmail}</span>
          <SignOutButton />
        </div>

        <main className="p-4 sm:p-6 md:p-8">
          {tab === "overview" && <OverviewTab onNavigate={setTab} />}
          {tab === "listings" && <ListingsManager />}
          {tab === "journal" && <JournalManager />}
          {tab === "orders" && <OrdersTab />}
          {tab === "payments" && <PaymentsTab />}
        </main>
      </div>
    </div>
  );
}
