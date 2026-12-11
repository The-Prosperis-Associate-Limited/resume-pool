"use client";

import { motion } from "motion/react";
import { useId, useRef, useState } from "react";
import { DRAW, DRAW_FILL } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ChartTooltip } from "./chart-tooltip";
import { compact, niceMax, smoothPath, type Point } from "./chart-utils";

export interface AreaSeries {
  name: string;
  color: string;
  values: number[];
  fill?: number;
}

interface Props {
  series: AreaSeries[];
  labels: string[];
  height?: number;
  format?: (value: number) => string;
  ariaLabel: string;
}

const W = 600;

export const AreaChart = function ({ series, labels, height = 220, format = compact, ariaLabel }: Props) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const x = (i: number) => (n > 1 ? i * (W / (n - 1)) : W / 2);
  const step = Math.max(1, Math.ceil(n / 7));
  const y = (v: number) => height - 4 - (v / max) * (height - 16);

  const onMove = (event: React.PointerEvent) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || n < 2) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setHover(Math.round(ratio * (n - 1)));
  };

  return (
    <div>
      <div
        ref={box}
        className="relative touch-pan-y"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={ariaLabel}
      >
        <svg
          viewBox={`0 0 ${W} ${height}`}
          preserveAspectRatio="none"
          style={{ height }}
          className="block w-full overflow-visible"
        >
          <defs>
            <clipPath id={`${id}-reveal`}>
              <motion.rect
                x={-8}
                y={-8}
                height={height + 16}
                initial={{ width: 0 }}
                animate={{ width: W + 16 }}
                transition={DRAW}
              />
            </clipPath>
          </defs>
          <g stroke="var(--line-2)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke">
            {[0.25, 0.5, 0.75, 1].map((f) => (
              <line key={f} x1="0" x2={W} y1={y(max * f)} y2={y(max * f)} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          {series.map((s, k) => {
            const line = smoothPath(s.values.map((v, i): Point => [x(i), y(v)]));
            return (
              <g key={s.name}>
                <defs>
                  <linearGradient id={`${id}-${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor={s.color} stopOpacity={s.fill ?? 0.2} />
                    <stop offset="1" stopColor={s.color} stopOpacity="0" />
                  </linearGradient>
                </defs>
                {s.fill !== 0 && (
                  <motion.path
                    d={`${line} L${x(n - 1)},${height} L${x(0)},${height} Z`}
                    fill={`url(#${id}-${k})`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={DRAW_FILL}
                  />
                )}
                <path
                  d={line}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  clipPath={`url(#${id}-reveal)`}
                />
              </g>
            );
          })}
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1="0"
              y2={height}
              stroke="var(--faint)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        {hover !== null &&
          series.map((s) => (
            <span
              key={s.name}
              className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full border-2 border-white shadow-sm"
              style={{ left: `${(x(hover) / W) * 100}%`, top: y(s.values[hover] ?? 0), background: s.color }}
            />
          ))}
        <ChartTooltip
          visible={hover !== null}
          left={hover === null ? 0 : (x(hover) / W) * 100}
          top={hover === null ? 0 : Math.min(...series.map((s) => y(s.values[hover] ?? 0))) - 8}
          title={hover === null ? "" : labels[hover]}
          rows={
            hover === null
              ? []
              : series.map((s) => ({ name: s.name, color: s.color, value: format(s.values[hover] ?? 0) }))
          }
        />
      </div>
      <div className="text-subtle relative mt-2 h-4 text-[11px] font-semibold">
        {labels.map((label, i) =>
          (i % step === 0 && n - 1 - i >= step * 0.75) || i === n - 1 ? (
            <span
              key={`${label}-${i}`}
              className={cn(
                "absolute whitespace-nowrap",
                i === 0 ? "" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2",
                i !== n - 1 && ((i / step) % 2 === 1 || n - 1 - i < step * 1.5) && "hidden sm:block",
              )}
              style={{ left: `${(x(i) / W) * 100}%` }}
            >
              {label}
            </span>
          ) : null,
        )}
      </div>
    </div>
  );
};
