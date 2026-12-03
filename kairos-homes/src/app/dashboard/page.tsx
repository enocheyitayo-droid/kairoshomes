"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { OverviewTab } from "@/components/dashboard/overview-tab";
import { ListingsManager } from "@/components/dashboard/listings-manager";
import { JournalManager } from "@/components/dashboard/journal-manager";
import { OrdersTab } from "@/components/dashboard/orders-tab";
import { PaymentsTab } from "@/components/dashboard/payments-tab";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DashboardPasswordGate } from "@/components/dashboard/password-gate";
import type { DashboardTab } from "@/components/dashboard/types";

export default function DashboardPage() {
  const [tab, setTab] = useState<DashboardTab>("overview");

  return (
    <DashboardPasswordGate>
    <div className="flex min-h-screen flex-col bg-surface text-ink md:flex-row">
      <DashboardSidebar active={tab} onChange={setTab} />
      <div className="min-w-0 flex-1 overflow-x-hidden">
        <header className="hidden items-center justify-between border-b border-hairline bg-surface-2/60 px-8 py-4 backdrop-blur md:flex">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-faint">Kairos Homes</p>
            <p className="font-display text-lg">Management Dashboard</p>
          </div>
          <ThemeToggle />
        </header>
        <main className="p-4 sm:p-6 md:p-8">
          {tab === "overview" && <OverviewTab onNavigate={setTab} />}
          {tab === "listings" && <ListingsManager />}
          {tab === "journal" && <JournalManager />}
          {tab === "orders" && <OrdersTab />}
          {tab === "payments" && <PaymentsTab />}
        </main>
      </div>
    </div>
    </DashboardPasswordGate>
  );
}
