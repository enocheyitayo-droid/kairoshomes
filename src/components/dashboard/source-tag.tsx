import { cn } from "@/lib/utils";

/**
 * Marks whether a row is a real Paga booking or seeded demo data.
 *
 * Worth the pixels: the two sit in the same table, and someone reading the
 * revenue figure needs to know at a glance which rows are money that actually
 * moved and which are placeholders left over from the demo content.
 */
export function SourceTag({ source, className }: { source: "live" | "demo"; className?: string }) {
  const live = source === "live";
  return (
    <span
      title={live ? "A real booking paid through Paga" : "Seeded demo data, not a real payment"}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        live
          ? "border-ok/30 bg-ok/10 text-ok"
          : "border-hairline bg-surface-3 text-ink-faint",
        className
      )}
    >
      {live && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ok" />}
      {live ? "Live" : "Demo"}
    </span>
  );
}
