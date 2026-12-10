"use client";

import { motion } from "motion/react";
import { CountUp } from "@/components/motion/count-up";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCount } from "@/lib/dashboard";
import { GROW } from "@/lib/motion";
import { formatNaira } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import type { PoolFacets, PoolInsights as Insights } from "@/types/pool";

interface Props {
  total: number | undefined;
  insights: Insights | null | undefined;
  facets: PoolFacets | undefined;
  salary: [number, number] | null;
}

const Tile = function ({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <StaggerItem className={cn("rounded-[18px] border bg-white px-4 py-3.5 shadow-xs", className)}>
      <p className="text-muted-foreground text-xs font-semibold">{label}</p>
      {children}
    </StaggerItem>
  );
};

const Value = ({ children }: { children: React.ReactNode }) => (
  <b className="mt-1 block text-[22px] leading-tight font-extrabold tracking-[-0.03em] tabular-nums">{children}</b>
);

const Histogram = function ({
  histogram,
  salary,
}: {
  histogram: NonNullable<Insights["salary_histogram"]>;
  salary: Props["salary"];
}) {
  const max = Math.max(1, ...histogram.buckets);
  const width = (histogram.to - histogram.from) / histogram.buckets.length;

  return (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-muted-foreground text-xs font-semibold">Salary asks in this search</p>
        <span className="text-subtle text-[11px] font-semibold">
          {formatNaira(histogram.from)} – {formatNaira(histogram.to)}
        </span>
      </div>
      <div className="mt-2 flex h-11.5 items-end gap-1" role="img" aria-label="Spread of monthly salary asks">
        {histogram.buckets.map((count, index) => {
          const low = histogram.from + index * width;
          const inRange = !salary || (low + width >= salary[0] && low <= salary[1]);
          return (
            <motion.i
              key={index}
              title={`${formatNaira(low)}–${formatNaira(low + width)}: ${count}`}
              className={cn(
                "flex-1 origin-bottom rounded-t-[4px] rounded-b-[2px]",
                inRange ? "bg-brand-600" : "bg-brand-100",
              )}
              style={{ height: `${Math.max(6, (count / max) * 100)}%` }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ ...GROW, delay: 0.3 + index * 0.05 }}
            />
          );
        })}
      </div>
    </>
  );
};

export const PoolInsights = function ({ total, insights, facets, salary }: Props) {
  if (total === undefined || !insights) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[repeat(3,minmax(0,1fr))_1.4fr]">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className={cn("h-24 rounded-[18px]", index === 2 && "hidden md:block", index === 3 && "hidden xl:block")}
          />
        ))}
      </div>
    );
  }

  const now = facets?.availability.find((entry) => entry.value === "IMMEDIATELY")?.count ?? 0;

  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[repeat(3,minmax(0,1fr))_1.4fr]">
      <Tile label="Matches">
        <Value>
          <CountUp value={total} />
        </Value>
        <p className={cn("text-xs", insights.new_since_yesterday ? "text-success font-bold" : "text-muted-foreground")}>
          {insights.new_since_yesterday
            ? `+${formatCount(insights.new_since_yesterday)} since yesterday`
            : "None new since yesterday"}
        </p>
      </Tile>
      <Tile label="Available now">
        <Value>
          <CountUp value={now} />
        </Value>
        <p className="text-muted-foreground text-xs">can start immediately</p>
      </Tile>
      <Tile label="Median ask" className="hidden md:block">
        <Value>{insights.median_salary === null ? "–" : formatNaira(insights.median_salary)}</Value>
        <p className="text-muted-foreground text-xs">
          {insights.median_salary === null ? "No salary asks given" : "a month"}
        </p>
      </Tile>
      {insights.salary_histogram && (
        <StaggerItem className="hidden rounded-[18px] border bg-white px-4 py-3.5 shadow-xs xl:block">
          <Histogram histogram={insights.salary_histogram} salary={salary} />
        </StaggerItem>
      )}
    </Stagger>
  );
};
