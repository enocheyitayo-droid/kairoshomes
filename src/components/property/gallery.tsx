"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { RoomArt } from "@/components/illustrations/room-art";
import type { ArtVariant, ListingRoom } from "@/lib/types";

export function Gallery({ rooms, art }: { rooms: ListingRoom[]; art: ArtVariant }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <h3 className="font-display text-2xl">Inside</h3>
      <p className="mt-1 text-sm text-ink-muted">
        A walk-through of the rooms that make this property feel like home.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-hairline">
        <div className="relative aspect-[16/9]">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              {rooms[active].key === "exterior" ? (
                <RoomArt room="exterior" art={art} className="h-full w-full" />
              ) : (
                <RoomArt room={rooms[active].key} art={art} className="h-full w-full" />
              )}
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-4 left-4 rounded-full bg-black/50 px-3 py-1 text-xs text-white backdrop-blur">
            {rooms[active].label}
          </div>
        </div>
      </div>

      <div className="kh-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2">
        {rooms.map((room, i) => (
          <button
            key={room.key}
            onClick={() => setActive(i)}
            className={cn(
              "relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg border transition-all",
              active === i ? "border-accent ring-2 ring-accent/30" : "border-hairline opacity-70 hover:opacity-100"
            )}
          >
            <RoomArt room={room.key} art={art} className="h-full w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
