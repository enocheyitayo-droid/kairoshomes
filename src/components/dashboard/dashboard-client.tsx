"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { OverviewTab } from "@/components/dashboard/overview-tab";
import { ListingsManager } from "@/components/dashboard/listings-manager";
import { OrdersTab } from "@/components/dashboard/orders-tab";
import { PaymentsTab } from "@/components/dashboard/payments-tab";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { DashboardTab } from "@/components/dashboard/types";

/**
 * Interactive dashboard shell — the existing layout, unchanged, with the
 * signed-in admin's email and a sign-out control added to the header.
 *
 * Rendering is gated by app/dashboard/page.tsx, which calls requireAdmin()
 * on the server before this component is sent to the browser.
 */
export function DashboardClient({ adminEmail }: { adminEmail: string }) {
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
          {tab === "overview" && <OverviewTab onNavigate={setTab} />}
          {tab === "listings" && <ListingsManager />}
          {tab === "orders" && <OrdersTab />}
          {tab === "payments" && <PaymentsTab />}
        </main>
      </div>
    </div>
  );
}
