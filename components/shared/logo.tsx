import Link from "next/link";
import { BrandMark } from "@/components/illustrations/brand-mark";
import { cn } from "@/lib/utils";

interface Props {
  href?: string;
  tone?: "light" | "dark";
  sub?: string;
  className?: string;
}

export const Logo = function ({ href = "/", tone = "light", sub = "by Prosperis", className }: Props) {
  const dark = tone === "dark";

  return (
    <Link
      href={href}
      aria-label="CVplace by Prosperis, home"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <BrandMark />
      <span className="leading-none">
        <span className="block text-[20px] tracking-[-0.03em]">
          <span className={cn("font-extrabold", dark ? "text-art-glow" : "text-[#0f766e]")}>CV</span>
          <span className={cn("font-bold", dark ? "text-white" : "text-foreground")}>place</span>
        </span>
        <small
          className={cn(
            "mt-1 block max-w-40 truncate text-[11px] font-semibold tracking-wide",
            dark ? "text-art-muted" : "text-muted-foreground",
          )}
        >
          {sub}
        </small>
      </span>
    </Link>
  );
};
