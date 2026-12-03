import Link from "next/link";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/brand/brand-logo";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 group", className)}>
      <BrandMark size={32} />
      <span className="font-display text-lg tracking-tight">
        Kairos <span className="text-accent">Homes</span>
      </span>
    </Link>
  );
}
