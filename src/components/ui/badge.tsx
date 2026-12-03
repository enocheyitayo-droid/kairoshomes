import { cn } from "@/lib/utils";
import type {
  ListingStatus,
  OrderStatus,
  PaymentStatus,
} from "@/lib/types";

export function Badge({
  children,
  className,
  tone = "default",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "default" | "accent" | "ok" | "pending" | "muted" | "danger";
}) {
  const tones: Record<string, string> = {
    default: "bg-surface-3 text-ink-muted border border-hairline",
    accent: "bg-accent text-accent-ink",
    ok: "bg-ok/15 text-ok border border-ok/25",
    pending: "bg-pending/15 text-pending border border-pending/25",
    muted: "bg-refunded/15 text-ink-muted border border-refunded/25",
    danger: "bg-red-500/15 text-red-500 border border-red-500/25",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

const listingStatusTone: Record<ListingStatus, Parameters<typeof Badge>[0]["tone"]> = {
  Available: "ok",
  Featured: "accent",
  "Under Contract": "pending",
  Sold: "muted",
  Rented: "muted",
};

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  return <Badge tone={listingStatusTone[status]}>{status}</Badge>;
}

const orderStatusTone: Record<OrderStatus, Parameters<typeof Badge>[0]["tone"]> = {
  New: "accent",
  Confirmed: "ok",
  Completed: "default",
  Cancelled: "danger",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={orderStatusTone[status]}>{status}</Badge>;
}

const paymentStatusTone: Record<PaymentStatus, Parameters<typeof Badge>[0]["tone"]> = {
  Paid: "ok",
  Pending: "pending",
  Refunded: "muted",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={paymentStatusTone[status]}>{status}</Badge>;
}
