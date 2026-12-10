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

export const ShortlistArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <path
        d="M38 30h40l8 8h36a6 6 0 0 1 6 6v44a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6Z"
        fill="var(--brand-50)"
        stroke="var(--brand-600)"
        strokeOpacity=".35"
      />
      <Card x={50} y={20} w={40} h={50} faded />
      <Card x={70} y={26} w={40} h={50} />
      <path d="M32 54h96v34a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V54Z" fill="white" stroke="var(--border)" />
      <path
        d="m80 64 3 6.2 6.8 1-4.9 4.8 1.1 6.8L80 79.6l-6 3.2 1.1-6.8-4.9-4.8 6.8-1L80 64Z"
        fill="var(--highlight)"
      />
      <circle cx="134" cy="26" r="3" fill="var(--art-glow)" />
      <circle cx="24" cy="40" r="2.5" fill="var(--primary)" fillOpacity=".5" />
    </Scene>
  );
};

export const MessagesArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <path
        d="M28 26h62a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H48l-12 10V68h-8a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8Z"
        fill="white"
        stroke="var(--border)"
      />
      <path
        d="M32 40h50M32 50h36"
        stroke="var(--brand-600)"
        strokeOpacity=".3"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M132 46H76a8 8 0 0 0-8 8v22a8 8 0 0 0 8 8h36l12 9v-9h8a8 8 0 0 0 8-8V54a8 8 0 0 0-8-8Z"
        fill="var(--primary)"
      />
      <circle cx="90" cy="65" r="3.5" fill="white" />
      <circle cx="104" cy="65" r="3.5" fill="white" fillOpacity=".8" />
      <circle cx="118" cy="65" r="3.5" fill="white" fillOpacity=".6" />
      <circle cx="140" cy="28" r="3" fill="var(--highlight)" />
      <circle cx="18" cy="84" r="2.5" fill="var(--art-glow)" />
    </Scene>
  );
};

export const TeamArt = function ({ className }: Props) {
  const person = (x: number, y: number, scale: number, fill: string) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="0" cy="0" r="11" fill={fill} />
      <path d="M-19 34a19 19 0 0 1 38 0Z" fill={fill} />
    </g>
  );
  return (
    <Scene className={className}>
      <rect x="22" y="30" width="116" height="62" rx="10" fill="white" stroke="var(--border)" />
      {person(52, 52, 0.85, "var(--brand-50)")}
      {person(108, 52, 0.85, "var(--brand-50)")}
      {person(80, 46, 1.05, "var(--primary)")}
      <g transform="translate(118 22)">
        <circle r="11" fill="var(--highlight)" />
        <path d="M0-5v10M-5 0h10" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </g>
      <circle cx="26" cy="20" r="2.5" fill="var(--art-glow)" />
    </Scene>
  );
};

export const SavedSearchArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={30} y={30} faded />
      <Card x={52} y={22} w={48} h={62} />
      <circle cx="104" cy="54" r="16" fill="white" fillOpacity=".75" stroke="var(--primary)" strokeWidth="5" />
      <path d="m115 66 11 11" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" />
      <g transform="translate(118 18)">
        <path d="M-9 8a9 9 0 0 1 18 0v4l3 4h-24l3-4Z" fill="var(--highlight)" />
        <circle cy="19" r="3" fill="var(--highlight)" />
      </g>
      <circle cx="24" cy="24" r="2.5" fill="var(--art-glow)" />
    </Scene>
  );
};

export const HireArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={34} y={26} faded />
      <Card x={58} y={18} w={50} h={66} />
      <g transform="translate(108 70)">
        <circle r="17" fill="var(--primary)" />
        <path d="m-8 0 5.5 5.5L9-6" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M30 18l3 6M44 12v7M20 30l6 2" stroke="var(--highlight)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="136" cy="30" r="3" fill="var(--art-glow)" />
      <circle cx="130" cy="16" r="2" fill="var(--highlight)" />
    </Scene>
  );
};

export const InviteArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <rect x="30" y="38" width="100" height="56" rx="8" fill="white" stroke="var(--border)" />
      <Card x={56} y={14} w={48} h={52} />
      <path
        d="M30 46l50 30 50-30v40a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V46Z"
        fill="var(--brand-50)"
        stroke="var(--brand-600)"
        strokeOpacity=".35"
      />
      <g transform="translate(124 30)">
        <circle r="12" fill="var(--primary)" />
        <path d="m-5 0 3.5 3.5L6-4" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle cx="22" cy="28" r="2.5" fill="var(--highlight)" />
    </Scene>
  );
};

export const PausedArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={34} y={26} faded />
      <Card x={58} y={18} w={50} h={66} faded />
      <g transform="translate(108 66)">
        <circle r="18" fill="white" stroke="var(--border)" />
        <rect x="-7" y="-8" width="5" height="16" rx="2" fill="var(--primary)" />
        <rect x="2" y="-8" width="5" height="16" rx="2" fill="var(--primary)" />
      </g>
      <circle cx="136" cy="26" r="3" fill="var(--art-glow)" />
      <circle cx="24" cy="36" r="2.5" fill="var(--highlight)" />
    </Scene>
  );
};

export const LiveProfileArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <circle cx="80" cy="54" r="40" fill="var(--brand-50)" />
      <circle cx="80" cy="54" r="28" fill="none" stroke="var(--brand-600)" strokeOpacity=".2" strokeDasharray="3 5" />
      <Card x={58} y={24} w={44} h={58} />
      <g transform="translate(108 30)">
        <circle r="10" fill="var(--primary)" />
        <circle r="4" fill="white" />
      </g>
      <path d="M26 30l4 4M134 78l5 2M24 76h6" stroke="var(--highlight)" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  );
};

export const StillLookingArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <rect x="40" y="22" width="80" height="70" rx="10" fill="white" stroke="var(--border)" />
      <path d="M40 38h80" stroke="var(--border)" />
      <circle cx="52" cy="30" r="2.5" fill="var(--brand-600)" fillOpacity=".35" />
      <circle cx="60" cy="30" r="2.5" fill="var(--brand-600)" fillOpacity=".35" />
      <g transform="translate(80 64)">
        <circle r="16" fill="var(--brand-50)" stroke="var(--primary)" strokeWidth="3" />
        <path d="M0-8v9l6 4" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(122 24)">
        <circle r="11" fill="var(--highlight)" />
        <path d="M-3-3a3 3 0 1 1 3 3v2M0 6v.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <circle cx="26" cy="70" r="2.5" fill="var(--art-glow)" />
    </Scene>
  );
};

export const NotificationsArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <rect x="30" y="30" width="100" height="22" rx="7" fill="white" stroke="var(--border)" />
      <rect x="38" y="58" width="84" height="20" rx="7" fill="white" stroke="var(--border)" opacity=".6" />
      <circle cx="42" cy="41" r="5" fill="var(--brand-50)" stroke="var(--brand-600)" strokeOpacity=".35" />
      <path d="M53 38h48M53 44h30" stroke="var(--brand-600)" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 68h44" stroke="var(--border)" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(120 26)">
        <path d="M-10 8a10 10 0 0 1 20 0v5l3 4h-26l3-4Z" fill="var(--primary)" />
        <circle cy="20" r="3" fill="var(--primary)" />
        <circle cx="9" cy="-4" r="4" fill="var(--highlight)" />
      </g>
      <circle cx="22" cy="86" r="2.5" fill="var(--art-glow)" />
    </Scene>
  );
};

export const LostPageArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={34} y={30} faded />
      <g transform="rotate(-8 80 50)">
        <Card x={58} y={18} w={50} h={66} />
      </g>
      <circle cx="104" cy="66" r="15" fill="white" stroke="var(--primary)" strokeWidth="5" />
      <path d="m115 77 11 11" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M100 62.5a4 4 0 1 1 5.5 3.7c-1 .4-1.5 1.2-1.5 2.3"
        stroke="var(--highlight)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="104" cy="72" r="1.6" fill="var(--highlight)" />
      <circle cx="28" cy="22" r="2.5" fill="var(--art-glow)" />
      <circle cx="136" cy="34" r="3" fill="var(--highlight)" />
    </Scene>
  );
};

export const BrokenPageArt = function ({ className }: Props) {
  return (
    <Scene className={className}>
      <Card x={36} y={22} w={50} h={66} />
      <g transform="translate(6 4) rotate(10 104 54)">
        <Card x={80} y={22} w={36} h={66} faded />
      </g>
      <path d="m84 20-4 14 6 8-5 12 5 10-4 14" stroke="var(--page)" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="62" cy="80" r="13" fill="var(--highlight)" />
      <path d="M62 73v8" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="62" cy="86" r="2" fill="white" />
      <circle cx="132" cy="24" r="2.5" fill="var(--art-glow)" />
      <circle cx="24" cy="40" r="3" fill="var(--highlight)" />
    </Scene>
  );
};
