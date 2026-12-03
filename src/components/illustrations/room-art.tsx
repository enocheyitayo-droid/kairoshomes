import { useId } from "react";
import type { ArtVariant, RoomKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const stroke = "var(--kh-ink-muted)";

function Panel({
  id,
  tint,
  children,
}: {
  id: string;
  tint: number;
  children: React.ReactNode;
}) {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--kh-surface-3)" />
          <stop offset="100%" stopColor="var(--kh-surface-2)" />
        </linearGradient>
        <radialGradient id={`${id}-warm`}>
          <stop offset="0%" stopColor="var(--kh-accent)" stopOpacity={0.35 + tint * 0.1} />
          <stop offset="100%" stopColor="var(--kh-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-bg)`} />
      <circle cx={80 + tint * 60} cy="60" r="140" fill={`url(#${id}-warm)`} style={{ mixBlendMode: "screen" }} />
      <g stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

const ICONS: Record<RoomKey, (props: { id: string }) => React.ReactNode> = {
  living: ({ id }) => (
    <Panel id={id} tint={0}>
      <rect x="90" y="170" width="220" height="60" rx="10" />
      <rect x="90" y="150" width="50" height="40" rx="8" />
      <rect x="260" y="150" width="50" height="40" rx="8" />
      <line x1="90" y1="230" x2="90" y2="250" />
      <line x1="310" y1="230" x2="310" y2="250" />
      <rect x="150" y="120" width="100" height="50" rx="6" />
      <circle cx="200" cy="145" r="14" />
      <rect x="40" y="60" width="320" height="2" opacity="0.4" />
    </Panel>
  ),
  kitchen: ({ id }) => (
    <Panel id={id} tint={1}>
      <rect x="60" y="150" width="280" height="70" rx="6" />
      <rect x="90" y="110" width="80" height="40" rx="4" />
      <rect x="230" y="110" width="80" height="40" rx="4" />
      <circle cx="140" cy="175" r="18" />
      <circle cx="200" cy="175" r="18" />
      <line x1="60" y1="150" x2="340" y2="150" />
      <rect x="260" y="150" width="60" height="70" rx="4" />
    </Panel>
  ),
  "primary-suite": ({ id }) => (
    <Panel id={id} tint={0}>
      <rect x="90" y="160" width="220" height="80" rx="10" />
      <line x1="90" y1="190" x2="310" y2="190" />
      <rect x="100" y="130" width="60" height="40" rx="8" />
      <rect x="240" y="130" width="60" height="40" rx="8" />
      <rect x="70" y="100" width="260" height="2" opacity="0.3" />
    </Panel>
  ),
  bath: ({ id }) => (
    <Panel id={id} tint={2}>
      <rect x="90" y="170" width="180" height="60" rx="26" />
      <line x1="300" y1="120" x2="300" y2="230" />
      <circle cx="300" cy="120" r="8" />
      <circle cx="140" cy="200" r="6" />
    </Panel>
  ),
  closet: ({ id }) => (
    <Panel id={id} tint={1}>
      <line x1="80" y1="110" x2="320" y2="110" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${110 + i * 35} 110 l-14 36`} />
      ))}
      <rect x="90" y="190" width="220" height="16" rx="4" />
    </Panel>
  ),
  exterior: ({ id }) => (
    <Panel id={id} tint={0}>
      <rect x="110" y="140" width="180" height="90" rx="6" />
      <polygon points="110,140 200,95 290,140" />
      <rect x="190" y="180" width="30" height="50" />
      <line x1="60" y1="230" x2="340" y2="230" />
    </Panel>
  ),
  office: ({ id }) => (
    <Panel id={id} tint={1}>
      <rect x="110" y="170" width="180" height="16" rx="4" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={130 + i * 70} y1="186" x2={130 + i * 70} y2="230" />
      ))}
      <rect x="150" y="110" width="100" height="60" rx="4" />
      <circle cx="200" cy="100" r="10" />
    </Panel>
  ),
  deck: ({ id }) => (
    <Panel id={id} tint={2}>
      <rect x="90" y="190" width="100" height="40" rx="8" />
      <circle cx="140" cy="175" r="18" />
      <path d="M260 230 q10 -60 0 -110" />
      <path d="M260 230 q30 -50 50 -90" />
      <line x1="60" y1="230" x2="340" y2="230" />
    </Panel>
  ),
};

export function RoomArt({
  room,
  className,
}: {
  room: RoomKey;
  art?: ArtVariant;
  className?: string;
}) {
  const reactId = useId().replace(/:/g, "");
  const id = `room-${room}-${reactId}`;
  const Icon = ICONS[room];
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Icon id={id} />
    </div>
  );
}
