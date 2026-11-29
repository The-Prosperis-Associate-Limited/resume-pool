import { cn } from "@/lib/utils";

interface Props {
  className?: string;
}

const Scene = function ({ className, children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 160 112" fill="none" aria-hidden className={cn("h-28 w-40", className)}>
      <ellipse cx="80" cy="100" rx="58" ry="6" fill="var(--brand-600)" fillOpacity=".08" />
      {children}
    </svg>
  );
};

const Card = function ({
  x,
  y,
  w = 44,
  h = 56,
  faded,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  faded?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={faded ? 0.55 : 1}>
      <rect width={w} height={h} rx="6" fill="white" stroke="var(--border)" />
      <circle cx="11" cy="12" r="5" fill="var(--brand-50)" stroke="var(--brand-600)" strokeOpacity=".35" />
      <path
        d={`M20 10h${w - 28}M20 15h${w - 34}`}
        stroke="var(--brand-600)"
        strokeOpacity=".3"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d={`M7 27h${w - 14}M7 34h${w - 20}M7 41h${w - 24}`}
        stroke="var(--border)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
};

export const ProfileBuilderArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={44} y={18} w={60} h={76} />
      <rect x="52" y="78" width="44" height="8" rx="4" fill="var(--brand-50)" />
      <rect x="52" y="78" width="18" height="8" rx="4" fill="var(--primary)" />
      <g transform="translate(96 20) rotate(35)">
        <rect width="9" height="44" rx="2" fill="var(--highlight)" />
        <path d="M0 44h9l-4.5 9L0 44Z" fill="var(--brand-900)" fillOpacity=".7" />
        <rect width="9" height="7" rx="2" fill="var(--brand-700)" />
      </g>
      <circle cx="32" cy="34" r="3" fill="var(--art-glow)" />
      <circle cx="124" cy="80" r="2.5" fill="var(--highlight)" />
    </Scene>
  );
};

export const PoolSearchArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={24} y={30} faded />
      <Card x={92} y={30} faded />
      <Card x={56} y={20} w={48} h={62} />
      <circle cx="98" cy="62" r="17" fill="white" fillOpacity=".7" stroke="var(--primary)" strokeWidth="5" />
      <path d="m110 75 12 12" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" />
      <circle cx="92" cy="56" r="4" fill="white" />
      <circle cx="30" cy="20" r="2.5" fill="var(--highlight)" />
    </Scene>
  );
};

export const ReviewQueueArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={30} y={34} faded />
      <Card x={46} y={26} faded />
      <Card x={62} y={18} w={50} h={66} />
      <circle cx="108" cy="78" r="14" fill="var(--primary)" />
      <path d="m101 78 5 5 9-10" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="132" cy="36" r="3" fill="var(--art-glow)" />
      <circle cx="26" cy="24" r="2.5" fill="var(--highlight)" />
    </Scene>
  );
};

export const TransferArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <rect x="22" y="30" width="56" height="40" rx="8" fill="white" stroke="var(--border)" />
      <path d="M22 42h56" stroke="var(--brand-600)" strokeOpacity=".3" strokeWidth="5" />
      <rect
        x="30"
        y="54"
        width="18"
        height="6"
        rx="3"
        fill="var(--brand-50)"
        stroke="var(--brand-600)"
        strokeOpacity=".35"
      />
      <g transform="translate(96 22)">
        <rect width="42" height="58" rx="6" fill="white" stroke="var(--border)" />
        <path d="M9 13h24M9 21h16M9 29h20" stroke="var(--border)" strokeWidth="3" strokeLinecap="round" />
        <path d="M9 41h24" stroke="var(--primary)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M0 52l7 6 7-6 7 6 7-6 7 6 7-6" stroke="var(--border)" fill="white" />
      </g>
      <path
        d="M80 50h12m0 0-5-5m5 5-5 5"
        stroke="var(--primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="132" cy="20" r="3" fill="var(--art-glow)" />
      <circle cx="18" cy="84" r="2.5" fill="var(--highlight)" />
    </Scene>
  );
};

export const UnlockedCvArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={34} y={28} faded />
      <Card x={56} y={18} w={50} h={66} />
      <g transform="translate(96 54)">
        <rect width="28" height="22" rx="5" fill="var(--primary)" />
        <path
          d="M7 0v-6a7 7 0 0 1 13.5-2.6"
          stroke="var(--primary)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="14" cy="11" r="3" fill="white" />
      </g>
      <circle cx="128" cy="30" r="3" fill="var(--highlight)" />
      <circle cx="28" cy="20" r="2.5" fill="var(--art-glow)" />
    </Scene>
  );
};
