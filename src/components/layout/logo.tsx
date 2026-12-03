import Link from "next/link";
import { cn } from "@/lib/utils";
import { KairosMark } from "@/components/brand/kairos-mark";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 group", className)}>
      <KairosMark className="h-7 w-7 text-ink" />
      <span className="font-display text-lg tracking-tight">
        Kairos <span className="text-accent">Homes</span>
      </span>
    </Link>
  );
}
