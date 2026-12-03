import { BrandLockup } from "@/components/brand/brand-logo";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
      <BrandLockup width={180} />
      <p className="font-display text-xs tracking-[0.3em] text-ink-faint">LOADING</p>
    </div>
  );
}
