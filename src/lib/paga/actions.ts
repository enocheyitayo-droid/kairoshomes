"use server";

import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/auth/dal";
import {
  markBookingRefunded,
  setBookingOrderStatus,
  type BookingOrderStatus,
} from "./bookings";

/**
 * Dashboard actions on real bookings.
 *
 * Every one re-checks the caller is an admin. A Server Action is a public HTTP
 * endpoint — being rendered inside an admin-only page does not protect it, so
 * the check has to live here rather than only in the page that imports it.
 */

const ORDER_STATUSES: BookingOrderStatus[] = ["New", "Confirmed", "Completed", "Cancelled"];

export async function updateBookingOrderStatusAction(
  reference: string,
  orderStatus: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: "Not signed in as an admin." };

  if (!ORDER_STATUSES.includes(orderStatus as BookingOrderStatus)) {
    return { ok: false, error: "Unknown status." };
  }
  if (!reference) return { ok: false, error: "Missing reference." };

  const ok = await setBookingOrderStatus(reference, orderStatus as BookingOrderStatus);
  if (!ok) return { ok: false, error: "Could not save that change." };

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function refundBookingAction(
  reference: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, error: "Not signed in as an admin." };
  if (!reference) return { ok: false, error: "Missing reference." };

  const ok = await markBookingRefunded(reference);
  if (!ok) {
    return {
      ok: false,
      error: "Only a paid booking that has not already been refunded can be marked refunded.",
    };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}
