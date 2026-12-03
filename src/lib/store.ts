"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Listing,
  OrderRecord,
  OrderStatus,
  PaymentRecord,
  JournalPost,
} from "./types";
import { SEED_JOURNAL, SEED_LISTINGS, SEED_ORDERS, SEED_PAYMENTS } from "./seed-data";
import { makeId, makeOrderReference, slugify } from "./utils";

interface KairosState {
  listings: Listing[];
  journal: JournalPost[];
  orders: OrderRecord[];
  payments: PaymentRecord[];

  addListing: (listing: Omit<Listing, "id" | "slug" | "likes" | "createdAt"> & { slug?: string }) => Listing;
  updateListing: (id: string, patch: Partial<Listing>) => void;
  deleteListing: (id: string) => void;
  toggleFeatured: (id: string) => void;

  addOrder: (order: Omit<OrderRecord, "id" | "createdAt" | "reference">) => OrderRecord;
  updateOrderStatus: (id: string, status: OrderStatus) => void;

  addPayment: (payment: Omit<PaymentRecord, "id">) => PaymentRecord;
  updatePaymentStatus: (id: string, status: PaymentRecord["status"]) => void;

  resetDemoData: () => void;
}

export const useKairosStore = create<KairosState>()(
  persist(
    (set) => ({
      listings: SEED_LISTINGS,
      journal: SEED_JOURNAL,
      orders: SEED_ORDERS,
      payments: SEED_PAYMENTS,

      addListing: (input) => {
        const listing: Listing = {
          ...input,
          id: makeId("lst"),
          slug: input.slug ? slugify(input.slug) : slugify(input.title),
          likes: 0,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ listings: [listing, ...state.listings] }));
        return listing;
      },

      updateListing: (id, patch) => {
        set((state) => ({
          listings: state.listings.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        }));
      },

      deleteListing: (id) => {
        set((state) => ({ listings: state.listings.filter((l) => l.id !== id) }));
      },

      toggleFeatured: (id) => {
        set((state) => ({
          listings: state.listings.map((l) =>
            l.id === id ? { ...l, featured: !l.featured } : l
          ),
        }));
      },

      addOrder: (input) => {
        const order: OrderRecord = {
          ...input,
          id: makeId("ord"),
          reference: makeOrderReference(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
      },

      updateOrderStatus: (id, status) => {
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        }));
      },

      addPayment: (input) => {
        const payment: PaymentRecord = { ...input, id: makeId("pay") };
        set((state) => ({ payments: [payment, ...state.payments] }));
        return payment;
      },

      updatePaymentStatus: (id, status) => {
        set((state) => ({
          payments: state.payments.map((p) => (p.id === id ? { ...p, status } : p)),
        }));
      },

      resetDemoData: () => {
        set({
          listings: SEED_LISTINGS,
          journal: SEED_JOURNAL,
          orders: SEED_ORDERS,
          payments: SEED_PAYMENTS,
        });
      },
    }),
    {
      name: "kairos-homes:data",
      version: 1,
      skipHydration: true,
    }
  )
);
