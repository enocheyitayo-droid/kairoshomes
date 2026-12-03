import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { requireAdmin } from "@/lib/auth/dal";
import { listBookings } from "@/lib/paga/bookings";

export const metadata: Metadata = {
  title: "Dashboard · Kairos Homes",
  robots: { index: false, follow: false },
};

/**
 * The auth check runs here, in the page Server Component, rather than in a
 * layout — per the Next.js authentication guide, layouts do not re-render on
 * navigation and cannot stop their child segments from rendering.
 *
 * requireAdmin() redirects to /login unless the visitor is a signed-in
 * administrator, so the dashboard never reaches an unauthorised browser.
 */
export default async function DashboardPage() {
  const admin = await requireAdmin();

  // Fetched here, on the server, because the bookings table has RLS on with
  // no permissive policy: there is no browser-side route to this data, which
  // is what keeps customers' contact details out of reach of a leaked
  // publishable key.
  const { bookings, error } = await listBookings();

  return (
    <DashboardClient adminEmail={admin.email} bookings={bookings} bookingsError={error} />
  );
}
