"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { Sparkline } from "@/components/charts/sparkline";
import { CountUp } from "@/components/motion/count-up";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Tone = "brand" | "amber" | "info" | "violet" | "rose";

const TONES: Record<Tone, { icon: string; spark: string }> = {
  brand: { icon: "bg-brand-50 text-primary", spark: "var(--chart-1)" },
  amber: { icon: "bg-highlight-50 text-warn", spark: "var(--chart-2)" },
  info: { icon: "bg-info-50 text-info", spark: "var(--chart-3)" },
  violet: { icon: "bg-violet-50 text-violet", spark: "var(--chart-4)" },
  rose: { icon: "bg-rose-50 text-rose", spark: "var(--chart-5)" },
};

interface Delta {
  label: string;
  trend: "up" | "down" | "flat";
}

interface Props {
  label: string;
  icon: LucideIcon;
  tone?: Tone;
  value?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  display?: React.ReactNode;
  delta?: Delta;
  spark?: number[];
  footer?: React.ReactNode;
  className?: string;
}

const DELTA = {
  up: "bg-success-50 text-success",
  down: "bg-danger-50 text-destructive",
  flat: "bg-line-2 text-muted-foreground",
} as const;

export const StatCard = function ({
  label,
  icon: Icon,
  tone = "brand",
  value,
  decimals,
  prefix,
  suffix,
  display,
  delta,
  spark,
  footer,
  className,
}: Props) {
  const style = TONES[tone];

  return (
    <motion.div
      variants={fadeUp}
      className={cn("bg-card relative overflow-hidden rounded-[18px] border p-4 pb-3.5 shadow-sm sm:p-4.5", className)}
    >
      <div className="text-muted-foreground flex items-center gap-2 text-[12.5px] font-semibold">
        <span className={cn("grid size-7.5 place-items-center rounded-[9px]", style.icon)}>
          <Icon className="size-3.75" />
        </span>
        {label}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <b className="text-[23px] leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-[28px]">
          {display ??
            (value !== undefined && <CountUp value={value} decimals={decimals} prefix={prefix} suffix={suffix} />)}
        </b>
        {delta && (
          <span className={cn("rounded-full px-1.75 py-0.5 text-[11.5px] font-bold", DELTA[delta.trend])}>
            {delta.label}
          </span>
        )}
      </div>
      {spark && <Sparkline values={spark} color={style.spark} className="mt-2.5" />}
      {footer && <div className="text-muted-foreground mt-2.5 text-xs">{footer}</div>}
    </motion.div>
  );
};
