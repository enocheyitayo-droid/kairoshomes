"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/** Real Kairos Homes brand assets, served from /public/brand/. */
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
  // Source lockup is 587 x 455.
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
