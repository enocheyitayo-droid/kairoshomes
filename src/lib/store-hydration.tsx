"use client";

import { useEffect, useState } from "react";
import { useKairosStore } from "./store";

/**
 * Zustand's persist middleware is created with skipHydration so the
 * server-rendered HTML always matches the seeded data. This component
 * pulls in whatever the visitor's browser has saved, once, after mount.
 */
export function StoreHydration({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    useKairosStore.persist.rehydrate();
    setReady(true);
  }, []);

  // Render immediately with seed data; swap in persisted data once ready.
  // Avoids a blank screen while keeping first paint deterministic.
  void ready;
  return <>{children}</>;
}
