import { KairosMark } from "@/components/brand/kairos-mark";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6">
      <KairosMark animated className="h-16 w-16 text-ink" />
      <p className="font-display text-sm tracking-[0.2em] text-ink-muted">
        KAIROS <span className="text-accent">HOMES</span>
      </p>
    </div>
  );
}
