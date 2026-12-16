import type { ArticleArtKey } from "@/types/article";

const CARD = { fill: "white", stroke: "var(--brand-100)", strokeWidth: 2 } as const;

const Lines = function ({ x, y, widths, gap = 12 }: { x: number; y: number; widths: number[]; gap?: number }) {
  return widths.map((width, index) => (
    <rect key={index} x={x} y={y + index * gap} width={width} height="5" rx="2.5" fill="var(--border)" />
  ));
};

const Graduates = () => (
  <>
    <rect x="70" y="34" width="72" height="88" rx="9" {...CARD} />
    <rect x="82" y="50" width="34" height="7" rx="3.5" fill="var(--primary)" />
    <Lines x={82} y={64} widths={[48, 40, 46, 30]} />
    <path d="M150 40l40-16 40 16-40 16z" fill="var(--brand-900)" />
    <path d="M168 48v16c0 6 10 10 22 10s22-4 22-10V48l-22 9z" fill="var(--brand-700)" />
    <path d="M226 42v22" stroke="var(--highlight)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="226" cy="67" r="4" fill="var(--highlight)" />
    <path d="M148 104h70" stroke="var(--brand-300)" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" />
    <path d="M212 98l8 6-8 6" fill="none" stroke="var(--brand-300)" strokeWidth="3" strokeLinecap="round" />
  </>
);

const Professionals = () => (
  <>
    {[0, 1, 2, 3].map((step) => (
      <rect
        key={step}
        x={64 + step * 40}
        y={104 - step * 20}
        width="36"
        height={20 + step * 20}
        rx="6"
        fill={step === 3 ? "var(--primary)" : "var(--brand-100)"}
      />
    ))}
    <circle cx="202" cy="34" r="10" fill="white" stroke="var(--primary)" strokeWidth="3" />
    <path d="M202 44v8" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
    <path d="M70 72c24-4 60-20 92-46" fill="none" stroke="var(--brand-500)" strokeWidth="3" strokeLinecap="round" />
    <path d="M152 24l12 0-2 12" fill="none" stroke="var(--brand-500)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="238" cy="26" r="5" fill="var(--highlight)" />
  </>
);

const Employers = () => (
  <>
    {[0, 1, 2].map((card) => (
      <g key={card} transform={`translate(${56 + card * 18} ${30 + card * 12})`}>
        <rect width="78" height="70" rx="9" {...CARD} />
        <circle cx="18" cy="20" r="8" fill="var(--brand-100)" />
        <rect x="32" y="15" width="34" height="5" rx="2.5" fill="var(--border)" />
        <rect x="32" y="24" width="24" height="5" rx="2.5" fill="var(--border)" />
        <rect x="12" y="42" width="54" height="5" rx="2.5" fill="var(--border)" />
      </g>
    ))}
    <circle cx="186" cy="62" r="28" fill="white" stroke="var(--primary)" strokeWidth="6" />
    <path d="M206 82l22 22" stroke="var(--primary)" strokeWidth="9" strokeLinecap="round" />
    <path
      d="M174 62l8 8 16-16"
      fill="none"
      stroke="var(--brand-500)"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="232" cy="30" r="5" fill="var(--highlight)" />
  </>
);

const Recruiters = () => (
  <>
    <rect x="58" y="30" width="96" height="46" rx="14" fill="var(--primary)" />
    <path d="M78 76l-6 14 18-14" fill="var(--primary)" />
    <rect x="74" y="45" width="50" height="6" rx="3" fill="white" fillOpacity=".9" />
    <rect x="74" y="57" width="34" height="6" rx="3" fill="white" fillOpacity=".6" />
    <rect x="128" y="70" width="100" height="46" rx="14" {...CARD} />
    <path d="M206 116l6 12-18-12" fill="white" stroke="var(--brand-100)" strokeWidth="2" strokeLinejoin="round" />
    <rect x="144" y="85" width="56" height="6" rx="3" fill="var(--border)" />
    <rect x="144" y="97" width="38" height="6" rx="3" fill="var(--border)" />
    <circle cx="218" cy="36" r="12" fill="var(--brand-50)" stroke="var(--brand-300)" strokeWidth="2" />
    <path d="M212 36l4 4 8-8" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
  </>
);

const Cv = () => (
  <>
    <rect x="96" y="18" width="98" height="114" rx="10" {...CARD} />
    <circle cx="118" cy="42" r="11" fill="var(--brand-100)" />
    <rect x="136" y="34" width="44" height="7" rx="3.5" fill="var(--primary)" />
    <rect x="136" y="46" width="30" height="5" rx="2.5" fill="var(--border)" />
    <rect x="108" y="64" width="26" height="5" rx="2.5" fill="var(--brand-300)" />
    <Lines x={108} y={76} widths={[72, 64, 70]} gap={10} />
    <rect x="108" y="108" width="26" height="5" rx="2.5" fill="var(--brand-300)" />
    <circle cx="196" cy="110" r="18" fill="var(--primary)" />
    <path d="M187 110l6 6 12-12" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
    <circle cx="76" cy="40" r="5" fill="var(--highlight)" />
  </>
);

const Interview = () => (
  <>
    <rect x="52" y="96" width="186" height="10" rx="5" fill="var(--brand-300)" />
    <circle cx="100" cy="50" r="14" fill="var(--brand-700)" />
    <path d="M76 96c0-16 10-28 24-28s24 12 24 28z" fill="var(--brand-700)" />
    <circle cx="190" cy="50" r="14" fill="var(--brand-100)" />
    <path d="M166 96c0-16 10-28 24-28s24 12 24 28z" fill="var(--brand-100)" />
    <rect x="124" y="20" width="42" height="24" rx="9" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
    {[134, 145, 156].map((cx) => (
      <circle key={cx} cx={cx} cy="32" r="2.6" fill="var(--primary)" />
    ))}
    <rect x="132" y="84" width="26" height="12" rx="2" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
    <circle cx="234" cy="28" r="5" fill="var(--highlight)" />
  </>
);

const Salary = () => (
  <>
    {[0, 1, 2, 3].map((coin) => (
      <ellipse
        key={coin}
        cx="110"
        cy={110 - coin * 12}
        rx="30"
        ry="9"
        fill="var(--brand-700)"
        stroke="white"
        strokeWidth="2"
      />
    ))}
    {[0, 1].map((coin) => (
      <ellipse
        key={coin}
        cx="160"
        cy={110 - coin * 12}
        rx="30"
        ry="9"
        fill="var(--brand-500)"
        stroke="white"
        strokeWidth="2"
      />
    ))}
    <circle cx="206" cy="52" r="26" fill="white" stroke="var(--primary)" strokeWidth="5" />
    <path
      d="M196 66V38l20 28V38M190 48h32M190 56h32"
      fill="none"
      stroke="var(--primary)"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M64 58c18-6 34-18 44-34" fill="none" stroke="var(--brand-300)" strokeWidth="3" strokeLinecap="round" />
    <path d="M100 22l9 1-1 9" fill="none" stroke="var(--brand-300)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="246" cy="104" r="5" fill="var(--highlight)" />
  </>
);

const Learning = () => (
  <>
    <path d="M60 50c26-8 52-6 84 8v70c-32-14-58-16-84-8z" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
    <path
      d="M228 50c-26-8-52-6-84 8v70c32-14 58-16 84-8z"
      fill="var(--brand-50)"
      stroke="var(--brand-100)"
      strokeWidth="2"
    />
    <Lines x={74} y={70} widths={[54, 48, 52, 40]} />
    <Lines x={160} y={70} widths={[54, 46, 50, 36]} />
    <circle cx="144" cy="28" r="15" fill="var(--highlight)" fillOpacity=".25" />
    <path d="M136 30a9 9 0 1 1 16 0c-2 3-3 4-3 7h-10c0-3-1-4-3-7z" fill="var(--highlight)" />
    <rect x="139" y="39" width="10" height="4" rx="2" fill="var(--brand-700)" />
  </>
);

const Networking = () => {
  const nodes: [number, number, number][] = [
    [145, 70, 16],
    [86, 40, 10],
    [92, 108, 10],
    [204, 38, 11],
    [214, 104, 10],
    [252, 72, 7],
    [46, 76, 7],
  ];
  const links = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [3, 5],
    [4, 5],
    [1, 6],
    [2, 6],
  ];
  return (
    <>
      {links.map(([from, to]) => (
        <line
          key={`${from}-${to}`}
          x1={nodes[from][0]}
          y1={nodes[from][1]}
          x2={nodes[to][0]}
          y2={nodes[to][1]}
          stroke="var(--brand-300)"
          strokeWidth="2.5"
        />
      ))}
      {nodes.map(([cx, cy, r], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={r}
          fill={index === 0 ? "var(--primary)" : index === 5 ? "var(--highlight)" : "white"}
          stroke={index === 0 || index === 5 ? "none" : "var(--brand-500)"}
          strokeWidth="3"
        />
      ))}
    </>
  );
};

const Teamwork = () => (
  <>
    {[
      [100, "var(--brand-100)"],
      [190, "var(--brand-300)"],
      [145, "var(--primary)"],
    ].map(([cx, fill]) => (
      <g key={cx}>
        <circle cx={cx} cy={cx === 145 ? 46 : 56} r="15" fill={fill as string} />
        <path
          d={`M${(cx as number) - 28} ${cx === 145 ? 118 : 122}c0-20 12-34 28-34s28 14 28 34z`}
          fill={fill as string}
          stroke="white"
          strokeWidth="3"
        />
      </g>
    ))}
    <path d="M60 26l6 6M66 26l-6 6" stroke="var(--highlight)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="232" cy="30" r="5" fill="var(--highlight)" />
  </>
);

const Hiring = () => (
  <>
    <rect x="70" y="22" width="104" height="104" rx="10" {...CARD} />
    <rect x="84" y="36" width="50" height="7" rx="3.5" fill="var(--primary)" />
    <Lines x={84} y={52} widths={[76, 68, 72, 50]} gap={11} />
    <path
      d="M86 110c6-8 10 4 16-2s8-8 14 0"
      fill="none"
      stroke="var(--brand-700)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <rect x="84" y="114" width="56" height="2" rx="1" fill="var(--border)" />
    <g transform="rotate(35 196 80)">
      <rect x="188" y="30" width="16" height="78" rx="5" fill="var(--brand-900)" />
      <path d="M188 108l8 16 8-16z" fill="var(--highlight)" />
      <rect x="188" y="40" width="16" height="6" fill="var(--brand-500)" />
    </g>
    <circle cx="232" cy="34" r="5" fill="var(--highlight)" />
  </>
);

const Decision = () => (
  <>
    <rect x="140" y="20" width="8" height="112" rx="4" fill="var(--brand-900)" />
    <path d="M152 34h70l14 13-14 13h-70z" fill="var(--primary)" />
    <path d="M136 66H66L52 79l14 13h70z" fill="white" stroke="var(--brand-300)" strokeWidth="2" />
    <rect x="164" y="44" width="40" height="6" rx="3" fill="white" fillOpacity=".85" />
    <rect x="80" y="76" width="40" height="6" rx="3" fill="var(--border)" />
    <ellipse cx="144" cy="132" rx="34" ry="5" fill="var(--brand-100)" />
    <circle cx="238" cy="104" r="5" fill="var(--highlight)" />
  </>
);

const SCENES: Record<ArticleArtKey, () => React.ReactNode> = {
  graduates: Graduates,
  professionals: Professionals,
  employers: Employers,
  recruiters: Recruiters,
  cv: Cv,
  interview: Interview,
  salary: Salary,
  learning: Learning,
  networking: Networking,
  teamwork: Teamwork,
  hiring: Hiring,
  decision: Decision,
};

export const ArticleArt = function ({ art, className }: { art: ArticleArtKey; className?: string }) {
  const Scene = SCENES[art] ?? Graduates;
  return (
    <svg viewBox="0 0 290 140" aria-hidden className={className}>
      <Scene />
    </svg>
  );
};
