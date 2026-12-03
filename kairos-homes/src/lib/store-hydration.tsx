"use client";

import { useEffect, useState } from "react";
import { useKairosStore } from "./store";
import { isSupabaseEnabled } from "./supabase";
import { hydrateFromSupabase } from "./sync";

/**
 * Zustand's persist middleware is created with skipHydration so the
 * server-rendered HTML always matches the seeded data. This component
 * pulls in whatever the visitor's browser has saved, once, after mount,
 * and (when Supabase is configured) also pulls the latest listings and
 * journal posts from Postgres so data is shared across browsers/devices.
 */
export function StoreHydration({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    useKairosStore.persist.rehydrate();

    if (isSupabaseEnabled()) {
      hydrateFromSupabase().then((remote) => {
        if (remote.listings?.length || remote.journal?.length) {
          useKairosStore.getState().hydrateFromRemote(remote);
        }
      });
    }

    setReady(true);
  }, []);

  // Render immediately with seed data; swap in persisted data once ready.
  // Avoids a blank screen while keeping first paint deterministic.
  void ready;
  return <>{children}</>;
}
