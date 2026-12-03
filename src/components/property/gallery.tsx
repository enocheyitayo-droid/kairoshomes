"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { RoomPhoto } from "@/components/ui/photo";
import type { ArtVariant, ListingRoom } from "@/lib/types";

/**
 * Property gallery. When the listing has real uploaded photos (`photos`),
 * those drive the gallery. Otherwise it falls back to per-room illustrations
 * keyed off the listing's room array (original demo behavior preserved).
 */
export function Gallery({
  rooms,
  art,
  slug,
  photos,
}: {
  rooms: ListingRoom[];
  art: ArtVariant;
  slug: string;
  photos?: string[];
}) {
  const [active, setActive] = useState(0);

  const hasRealPhotos = Boolean(photos && photos.length > 0);
  const total = hasRealPhotos ? photos!.length : rooms.length;
  const currentIdx = Math.min(active, total - 1);

  return (
    <div>
      <h3 className="font-display text-2xl">Inside</h3>
      <p className="mt-1 text-sm text-ink-muted">
        {hasRealPhotos
          ? "A walk-through of this property, photo by photo."
          : "A walk-through of the rooms that make this property feel like home."}
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-hairline">
        <div className="relative aspect-[16/9]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              {hasRealPhotos ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photos![currentIdx]}
                  alt={`Photo ${currentIdx + 1}`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <RoomPhoto
                  slug={slug}
                  room={rooms[currentIdx].key}
                  art={art}
                  alt={rooms[currentIdx].label}
                  className="h-full w-full"
                />
              )}
            </motion.div>
          </AnimatePresence>
          {!hasRealPhotos && (
            <div className="absolute bottom-4 left-4 rounded-full bg-black/50 px-3 py-1 text-xs text-white backdrop-blur">
              {rooms[currentIdx].label}
            </div>
          )}
          {hasRealPhotos && total > 1 && (
            <div className="absolute bottom-4 left-4 rounded-full bg-black/50 px-3 py-1 text-xs text-white backdrop-blur">
              {currentIdx + 1} / {total}
            </div>
          )}
        </div>
      </div>

      <div className="kh-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2">
        {hasRealPhotos
          ? photos!.map((url, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={cn(
                  "relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg border transition-all",
                  active === i ? "border-accent ring-2 ring-accent/30" : "border-hairline opacity-70 hover:opacity-100"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Thumb ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))
          : rooms.map((room, i) => (
              <button
                key={room.key}
                onClick={() => setActive(i)}
                className={cn(
                  "relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg border transition-all",
                  active === i ? "border-accent ring-2 ring-accent/30" : "border-hairline opacity-70 hover:opacity-100"
                )}
              >
                <RoomPhoto slug={slug} room={room.key} art={art} alt={room.label} className="h-full w-full" />
              </button>
            ))}
      </div>
    </div>
  );
}
