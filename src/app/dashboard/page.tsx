import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Dashboard · Kairos Homes",
  robots: { index: false, follow: false },
};

/**
 * The auth check runs here, in the page Server Component, rather than in a
 * layout — per the Next.js authentication guide, layouts do not re-render on
 * navigation and cannot prevent their child segments from rendering.
 *
 * requireAdmin() redirects to /login when the visitor is not a signed-in
 * administrator, so nothing below ever reaches an unauthorised browser.
 */
export default async function DashboardPage() {
  const admin = await requireAdmin();
  return <DashboardClient adminEmail={admin.email} />;
}
