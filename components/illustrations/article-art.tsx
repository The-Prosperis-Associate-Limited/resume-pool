import type { ArticleAudience } from "@/types/article";

const Graduates = () => (
  <>
    <rect x="70" y="34" width="72" height="88" rx="9" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
    <rect x="82" y="50" width="34" height="7" rx="3.5" fill="var(--primary)" />
    {[64, 76, 88, 100].map((y, i) => (
      <rect key={y} x="82" y={y} width={[48, 40, 46, 30][i]} height="5" rx="2.5" fill="var(--border)" />
    ))}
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
        <rect width="78" height="70" rx="9" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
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
    <rect x="128" y="70" width="100" height="46" rx="14" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
    <path d="M206 116l6 12-18-12" fill="white" stroke="var(--brand-100)" strokeWidth="2" strokeLinejoin="round" />
    <rect x="144" y="85" width="56" height="6" rx="3" fill="var(--border)" />
    <rect x="144" y="97" width="38" height="6" rx="3" fill="var(--border)" />
    <circle cx="218" cy="36" r="12" fill="var(--brand-50)" stroke="var(--brand-300)" strokeWidth="2" />
    <path d="M212 36l4 4 8-8" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
  </>
);

const SCENES: Record<ArticleAudience, () => React.ReactElement> = {
  graduates: Graduates,
  professionals: Professionals,
  employers: Employers,
  recruiters: Recruiters,
};

export const ArticleArt = function ({ audience, className }: { audience: ArticleAudience; className?: string }) {
  const Scene = SCENES[audience];
  return (
    <svg viewBox="0 0 290 140" aria-hidden className={className}>
      <Scene />
    </svg>
  );
};
