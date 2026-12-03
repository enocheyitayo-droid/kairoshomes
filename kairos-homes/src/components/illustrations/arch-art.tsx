import { useId } from "react";
import type { ArtVariant } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Original, generated architectural line-art / duotone illustrations used in
 * place of stock photography throughout Kairos Homes. Every color reads from
 * the Day/Night CSS custom properties, so a single markup renders correctly
 * in both modes with no extra logic.
 */

const UID_PREFIX = "kh";

function Glow({ cx, cy, r, id }: { cx: number; cy: number; r: number; id: string }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={`url(#${id})`}
      style={{ mixBlendMode: "screen" }}
    />
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--kh-surface-3)" />
        <stop offset="100%" stopColor="var(--kh-surface)" />
      </linearGradient>
      <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--kh-surface-2)" />
        <stop offset="100%" stopColor="var(--kh-surface-3)" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0%" stopColor="var(--kh-accent)" stopOpacity="0.9" />
        <stop offset="100%" stopColor="var(--kh-accent)" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-sun`}>
        <stop offset="0%" stopColor="var(--kh-accent-2)" stopOpacity="0.95" />
        <stop offset="60%" stopColor="var(--kh-accent)" stopOpacity="0.35" />
        <stop offset="100%" stopColor="var(--kh-accent)" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function Frame({
  id,
  children,
  viewBox = "0 0 800 600",
}: {
  id: string;
  children: React.ReactNode;
  viewBox?: string;
}) {
  return (
    <svg
      viewBox={viewBox}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-hidden
    >
      <Defs id={id} />
      <rect x="0" y="0" width="800" height="600" fill={`url(#${id}-sky)`} />
      {children}
    </svg>
  );
}

const stroke = "var(--kh-ink-faint)";
const strokeStrong = "var(--kh-ink-muted)";

function VillaDusk({ id }: { id: string }) {
  return (
    <Frame id={id}>
      <polygon points="0,520 150,330 300,520" fill={`url(#${id}-ground)`} opacity={0.5} />
      <polygon points="120,520 320,290 560,520" fill={`url(#${id}-ground)`} opacity={0.35} />
      <Glow cx={620} cy={150} r={140} id={`${id}-glow`} />
      {/* villa massing */}
      <rect x="140" y="360" width="520" height="160" fill="var(--kh-surface-2)" stroke={stroke} strokeWidth="2" />
      <rect x="140" y="300" width="230" height="70" fill="var(--kh-surface-2)" stroke={stroke} strokeWidth="2" />
      {/* roofline */}
      <line x1="120" y1="300" x2="390" y2="300" stroke={strokeStrong} strokeWidth="3" />
      <line x1="120" y1="360" x2="680" y2="360" stroke={strokeStrong} strokeWidth="3" />
      {/* glass bands */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={420 + i * 42}
          y="390"
          width="28"
          height="100"
          fill="var(--kh-accent)"
          opacity={i % 2 === 0 ? 0.55 : 0.25}
        />
      ))}
      <rect x="170" y="330" width="36" height="36" fill="var(--kh-accent)" opacity="0.4" />
      <rect x="230" y="330" width="36" height="36" fill="var(--kh-accent)" opacity="0.25" />
      {/* door */}
      <rect x="160" y="440" width="50" height="80" fill="var(--kh-surface-3)" stroke={stroke} />
      {/* ground line + tree */}
      <line x1="0" y1="520" x2="800" y2="520" stroke={stroke} strokeWidth="2" />
      <path
        d="M700 520 L700 440 M700 460 L730 420 M700 475 L670 430 M700 445 L720 400"
        stroke={strokeStrong}
        strokeWidth="2"
        fill="none"
      />
    </Frame>
  );
}

function LoftTwilight({ id }: { id: string }) {
  return (
    <Frame id={id}>
      <Glow cx={660} cy={120} r={160} id={`${id}-glow`} />
      {/* water horizon */}
      <rect x="0" y="470" width="800" height="50" fill="var(--kh-surface-3)" opacity="0.6" />
      <line x1="0" y1="470" x2="800" y2="470" stroke={stroke} strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line
          key={i}
          x1={i * 130}
          y1={480 + (i % 2) * 6}
          x2={i * 130 + 90}
          y2={480 + (i % 2) * 6}
          stroke={stroke}
          strokeWidth="1.5"
          opacity="0.5"
        />
      ))}
      {/* industrial massing */}
      <rect x="180" y="150" width="440" height="330" fill="var(--kh-surface-2)" stroke={stroke} strokeWidth="2" />
      <line x1="180" y1="210" x2="620" y2="210" stroke={strokeStrong} strokeWidth="2" />
      {/* grid windows */}
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 7 }).map((__, col) => {
          const lit = (row * 7 + col) % 5 === 0 || (row * 7 + col) % 7 === 0;
          return (
            <rect
              key={`${row}-${col}`}
              x={200 + col * 58}
              y={230 + row * 48}
              width="38"
              height="30"
              fill={lit ? "var(--kh-accent)" : "var(--kh-surface-3)"}
              opacity={lit ? 0.55 : 0.6}
              stroke={stroke}
              strokeWidth="1"
            />
          );
        })
      )}
      <line x1="0" y1="520" x2="800" y2="520" stroke={stroke} strokeWidth="2" />
    </Frame>
  );
}

function EstateAmber({ id }: { id: string }) {
  return (
    <Frame id={id}>
      <Glow cx={400} cy={110} r={180} id={`${id}-glow`} />
      {/* symmetrical estate */}
      <rect x="160" y="300" width="480" height="220" fill="var(--kh-surface-2)" stroke={stroke} strokeWidth="2" />
      <polygon points="160,300 400,210 640,300" fill="var(--kh-surface-3)" stroke={strokeStrong} strokeWidth="2.5" />
      {/* columns */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={250 + i * 78} y="340" width="14" height="140" fill="var(--kh-surface-3)" stroke={stroke} />
      ))}
      {/* windows row */}
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={295 + i * 78}
          y="350"
          width="30"
          height="40"
          fill="var(--kh-accent)"
          opacity={i === 1 ? 0.55 : 0.3}
        />
      ))}
      {/* entry */}
      <rect x="378" y="430" width="44" height="90" fill="var(--kh-surface-3)" stroke={stroke} />
      <path d="M378 430 A22 22 0 0 1 422 430" fill="none" stroke={stroke} strokeWidth="2" />
      {/* hedges */}
      <rect x="140" y="500" width="520" height="20" rx="10" fill="var(--kh-surface-3)" opacity="0.6" />
      <line x1="0" y1="520" x2="800" y2="520" stroke={stroke} strokeWidth="2" />
    </Frame>
  );
}

function CoastalGlow({ id }: { id: string }) {
  return (
    <Frame id={id}>
      <circle cx="650" cy="150" r="70" fill={`url(#${id}-sun)`} />
      <circle cx="650" cy="150" r="34" fill="var(--kh-accent-2)" opacity="0.85" />
      {/* horizon */}
      <rect x="0" y="330" width="800" height="190" fill="var(--kh-surface-3)" opacity="0.55" />
      <line x1="0" y1="330" x2="800" y2="330" stroke={stroke} strokeWidth="2" />
      {Array.from({ length: 10 }).map((_, i) => (
        <line
          key={i}
          x1={i * 85}
          y1={345 + ((i * 37) % 20)}
          x2={i * 85 + 55}
          y2={345 + ((i * 37) % 20)}
          stroke={stroke}
          strokeWidth="1.2"
          opacity="0.5"
        />
      ))}
      {/* cantilever */}
      <rect x="120" y="260" width="560" height="90" fill="var(--kh-surface-2)" stroke={stroke} strokeWidth="2" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect
          key={i}
          x={135 + i * 56}
          y="275"
          width="40"
          height="60"
          fill="var(--kh-accent)"
          opacity={i % 3 === 0 ? 0.55 : 0.22}
        />
      ))}
      {/* support column over bluff */}
      <rect x="360" y="350" width="26" height="90" fill="var(--kh-surface-3)" stroke={stroke} />
      <polygon points="200,520 0,600 800,600 600,520" fill="var(--kh-surface-3)" opacity="0.5" />
      <line x1="0" y1="520" x2="800" y2="520" stroke={stroke} strokeWidth="2" />
    </Frame>
  );
}

function SkylineWire({ id }: { id: string }) {
  return (
    <Frame id={id} viewBox="0 0 500 800">
      <defs>
        <linearGradient id={`${id}-sky2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--kh-surface-3)" />
          <stop offset="100%" stopColor="var(--kh-surface)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="500" height="800" fill={`url(#${id}-sky2)`} />
      <radialGradient id={`${id}-tglow`}>
        <stop offset="0%" stopColor="var(--kh-accent)" stopOpacity="0.5" />
        <stop offset="100%" stopColor="var(--kh-accent)" stopOpacity="0" />
      </radialGradient>
      <circle cx="250" cy="260" r="160" fill={`url(#${id}-tglow)`} />
      {/* tower outline */}
      <rect x="150" y="160" width="200" height="560" fill="none" stroke={strokeStrong} strokeWidth="2.5" />
      <line x1="150" y1="160" x2="250" y2="60" stroke={strokeStrong} strokeWidth="2.5" />
      <line x1="350" y1="160" x2="250" y2="60" stroke={strokeStrong} strokeWidth="2.5" />
      <line x1="250" y1="60" x2="250" y2="20" stroke={strokeStrong} strokeWidth="2" />
      {/* floor lines */}
      {Array.from({ length: 18 }).map((_, i) => (
        <line
          key={i}
          x1="150"
          y1={160 + i * 31}
          x2="350"
          y2={160 + i * 31}
          stroke={stroke}
          strokeWidth="1"
          opacity="0.6"
        />
      ))}
      {/* window grid with a few lit */}
      {Array.from({ length: 18 }).map((_, row) =>
        Array.from({ length: 5 }).map((__, col) => {
          const lit = (row * 5 + col) % 11 === 0;
          if (!lit) return null;
          return (
            <rect
              key={`${row}-${col}`}
              x={160 + col * 38}
              y={168 + row * 31}
              width="20"
              height="20"
              fill="var(--kh-accent)"
              opacity="0.7"
            />
          );
        })
      )}
      <line x1="60" y1="720" x2="440" y2="720" stroke={stroke} strokeWidth="2" />
    </Frame>
  );
}

const VARIANTS: Record<ArtVariant, (props: { id: string }) => React.ReactNode> = {
  "villa-dusk": VillaDusk,
  "loft-twilight": LoftTwilight,
  "estate-amber": EstateAmber,
  "coastal-glow": CoastalGlow,
  "skyline-wire": SkylineWire,
};

export function ArchArt({
  variant,
  className,
}: {
  variant: ArtVariant;
  className?: string;
}) {
  // useId() is stable across the server render and the client hydration
  // pass for the *same* component instance, unlike a module-level counter
  // (which drifts between SSR and CSR and causes a hydration mismatch).
  const reactId = useId().replace(/:/g, "");
  const id = `${UID_PREFIX}-${variant}-${reactId}`;
  const Variant = VARIANTS[variant];
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Variant id={id} />
    </div>
  );
}
