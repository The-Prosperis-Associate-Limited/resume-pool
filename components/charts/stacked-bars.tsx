"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { GROW } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ChartTooltip } from "./chart-tooltip";
import { compact, niceMax } from "./chart-utils";

export interface BarSeries {
  name: string;
  color: string;
  values: number[];
}

interface Props {
  series: BarSeries[];
  labels: string[];
  height?: number;
  format?: (value: number) => string;
  ariaLabel: string;
  tickEvery?: number;
}

export const StackedBars = function ({ series, labels, height = 190, format = compact, ariaLabel, tickEvery }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const totals = labels.map((_, i) => series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0));
  const max = niceMax(Math.max(0, ...totals));

  return (
    <div role="img" aria-label={ariaLabel}>
      <div className="relative" style={{ height }} onPointerLeave={() => setHover(null)}>
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((line) => (
            <span key={line} className="border-line-2 border-t border-dashed" />
          ))}
        </div>
        <div className="relative grid h-full items-end" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {labels.map((label, i) => (
            <div
              key={`${label}-${i}`}
              className="flex h-full items-end justify-center"
              onPointerEnter={() => setHover(i)}
            >
              <motion.div
                className={cn(
                  "flex w-[52%] max-w-7 origin-bottom flex-col-reverse overflow-hidden rounded-t-md transition-opacity duration-200",
                  hover !== null && hover !== i && "opacity-55",
                )}
                style={{ height: `${(totals[i] / max) * 100}%` }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ ...GROW, delay: 0.15 + i * 0.045 }}
              >
                {series.map((s) => (
                  <span
                    key={s.name}
                    style={{
                      height: `${totals[i] ? ((s.values[i] ?? 0) / totals[i]) * 100 : 0}%`,
                      background: s.color,
                    }}
                  />
                ))}
              </motion.div>
            </div>
          ))}
        </div>
        <ChartTooltip
          visible={hover !== null}
          left={hover === null ? 0 : ((hover + 0.5) / n) * 100}
          top={hover === null ? 0 : height - (totals[hover] / max) * height - 6}
          title={hover === null ? "" : labels[hover]}
          rows={
            hover === null
              ? []
              : series.map((s) => ({ name: s.name, color: s.color, value: format(s.values[hover] ?? 0) }))
          }
        />
      </div>
      <div
        className="text-subtle mt-2 grid text-center text-[11px] font-semibold"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {labels.map((label, i) => (
          <span
            key={`${label}-${i}`}
            className={
              tickEvery
                ? cn("whitespace-nowrap", (n - 1 - i) % tickEvery && "invisible")
                : n > 10 && i % 2 && i !== n - 1
                  ? "invisible sm:visible"
                  : undefined
            }
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};
