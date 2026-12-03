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
import {
  syncJournalDelete,
  syncJournalUpsert,
  syncListingDelete,
  syncListingUpsert,
} from "./sync";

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

  addJournalPost: (post: Omit<JournalPost, "id" | "slug" | "date"> & { slug?: string; date?: string }) => JournalPost;
  updateJournalPost: (id: string, patch: Partial<JournalPost>) => void;
  deleteJournalPost: (id: string) => void;

  /** Replace listings/journal wholesale (used by Supabase hydration). */
  hydrateFromRemote: (data: { listings?: Listing[]; journal?: JournalPost[] }) => void;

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
        syncListingUpsert(listing);
        return listing;
      },

      updateListing: (id, patch) => {
        let next: Listing | undefined;
        set((state) => ({
          listings: state.listings.map((l) => {
            if (l.id !== id) return l;
            next = { ...l, ...patch };
            return next;
          }),
        }));
        if (next) syncListingUpsert(next);
      },

      deleteListing: (id) => {
        set((state) => ({ listings: state.listings.filter((l) => l.id !== id) }));
        syncListingDelete(id);
      },

      toggleFeatured: (id) => {
        let next: Listing | undefined;
        set((state) => ({
          listings: state.listings.map((l) => {
            if (l.id !== id) return l;
            next = { ...l, featured: !l.featured };
            return next;
          }),
        }));
        if (next) syncListingUpsert(next);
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

      addJournalPost: (input) => {
        const post: JournalPost = {
          ...input,
          id: makeId("jnl"),
          slug: input.slug ? slugify(input.slug) : slugify(input.title),
          date: input.date ?? new Date().toISOString(),
        };
        set((state) => ({ journal: [post, ...state.journal] }));
        syncJournalUpsert(post);
        return post;
      },

      updateJournalPost: (id, patch) => {
        let next: JournalPost | undefined;
        set((state) => ({
          journal: state.journal.map((p) => {
            if (p.id !== id) return p;
            next = { ...p, ...patch };
            return next;
          }),
        }));
        if (next) syncJournalUpsert(next);
      },

      deleteJournalPost: (id) => {
        set((state) => ({ journal: state.journal.filter((p) => p.id !== id) }));
        syncJournalDelete(id);
      },

      hydrateFromRemote: ({ listings, journal }) => {
        set((state) => ({
          listings: listings && listings.length ? listings : state.listings,
          journal: journal && journal.length ? journal : state.journal,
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
