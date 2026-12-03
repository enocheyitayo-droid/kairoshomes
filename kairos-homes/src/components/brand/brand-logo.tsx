"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The real Kairos Homes brand assets, served from /public/brand/.
 *
 * The source PNGs are pure black on transparent background. Night mode is the
 * default here (dark surface, light ink) and .day on <html> flips to light
 * mode. So the image needs `filter: invert(1)` by default (black → white on
 * dark surface), and NO filter inside .day (stays black on light surface).
 * Because the source is pure black, inversion produces pure white — no color
 * halo.
 */

const MARK = "/brand/kairos-homes-mark.png";
const LOCKUP = "/brand/kairos-homes-lockup.png";

export function BrandMark({
  className,
  size = 28,
  priority,
}: {
  className?: string;
  size?: number;
  priority?: boolean;
}) {
  return (
    <Image
      src={MARK}
      alt="Kairos Homes"
      width={size}
      height={size}
      priority={priority}
      className={cn("kh-brand-asset select-none", className)}
      style={{ height: size, width: "auto" }}
    />
  );
}

export function BrandLockup({
  className,
  width = 240,
  priority,
}: {
  className?: string;
  width?: number;
  priority?: boolean;
}) {
  // Source lockup is 587 × 455 (ratio ~1.29).
  const height = Math.round(width * (455 / 587));
  return (
    <Image
      src={LOCKUP}
      alt="Kairos Homes"
      width={width}
      height={height}
      priority={priority}
      className={cn("kh-brand-asset select-none", className)}
      style={{ width, height: "auto" }}
    />
  );
}
