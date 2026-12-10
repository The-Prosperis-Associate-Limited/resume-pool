import { cn } from "@/lib/utils";

const GRADIENTS = [
  "from-brand-300 to-primary",
  "from-amber-400 to-amber-600",
  "from-indigo-400 to-indigo-700",
  "from-pink-400 to-pink-700",
  "from-sky-400 to-sky-700",
  "from-violet-400 to-violet-700",
];

const SIZES = {
  xs: "size-6 rounded-[7px] text-[10px]",
  sm: "size-7.5 rounded-[9px] text-[11px]",
  md: "size-9.5 rounded-[12px] text-[13px]",
  lg: "size-14 rounded-[16px] text-[19px]",
  xl: "size-19 rounded-[22px] text-[26px]",
} as const;

interface Props {
  name: string;
  size?: keyof typeof SIZES;
  round?: boolean;
  src?: string | null;
  className?: string;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const hash = (value: string) => [...value].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);

export const InitialsAvatar = function ({ name, size = "md", round, src, className }: Props) {
  const box = cn(
    "grid shrink-0 place-items-center overflow-hidden font-bold text-white",
    SIZES[size],
    round && "rounded-full",
    className,
  );

  if (src) {
    return (
      <span className={box}>
        {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs bypass the image optimiser */}
        <img src={src} alt="" className="size-full object-cover" />
      </span>
    );
  }

  return (
    <span aria-hidden className={cn(box, "bg-linear-to-br", GRADIENTS[hash(name) % GRADIENTS.length])}>
      {initials(name)}
    </span>
  );
};

export const CompanyTile = function ({ name, size = "md", className }: Omit<Props, "src" | "round">) {
  return (
    <span
      aria-hidden
      className={cn(
        "text-primary grid shrink-0 place-items-center border bg-white font-extrabold shadow-xs",
        SIZES[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
};
