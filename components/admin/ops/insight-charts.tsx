"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { formatCount } from "@/lib/dashboard";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const W = 560;
const H = 190;
const PAD = { top: 12, right: 8, bottom: 26, left: 44 };

const niceMax = (value: number) => {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
};

const roundedTop = (x: number, top: number, width: number, height: number) => {
  if (height <= 0) return "";
  const r = Math.min(4, width / 2, height);
  return `M${x} ${top + height}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + width - r}Q${x + width} ${top} ${x + width} ${top + r}V${top + height}Z`;
};

export interface BarPoint {
  key: string;
  label: string;
  axisLabel?: string;
  value: number;
  secondary?: number;
}

export const BarChart = function ({
  points,
  format = formatCount,
  ariaLabel,
  secondaryLabel,
  primaryLabel,
}: {
  points: BarPoint[];
  format?: (value: number) => string;
  ariaLabel: string;
  primaryLabel: string;
  secondaryLabel?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...points.map((point) => point.value), 0));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const slot = plotW / Math.max(points.length, 1);
  const barW = Math.max(4, Math.min(42, slot * 0.7));
  const y = (value: number) => PAD.top + plotH - (value / max) * plotH;
  const short = (value: number) =>
    value >= 1_000_000
      ? `${Math.round(value / 100_000) / 10}m`
      : value >= 1000
        ? `${Math.round(value / 100) / 10}k`
        : String(value);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={ariaLabel}>
        {[0, max / 2, max].map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--border)" strokeWidth="1" />
            <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
              {short(tick)}
            </text>
          </g>
        ))}
        {points.map((point, index) => {
          const x = PAD.left + index * slot + (slot - barW) / 2;
          const height = Math.max(point.value ? 2 : 0, PAD.top + plotH - y(point.value));
          const secondaryHeight = point.secondary ? Math.max(2, PAD.top + plotH - y(point.secondary)) : 0;
          return (
            <g key={point.key}>
              <motion.path
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, delay: index * 0.02, ease: EASE_OUT }}
                style={{ transformOrigin: `0px ${PAD.top + plotH}px`, transformBox: "view-box" }}
                d={roundedTop(x, PAD.top + plotH - height, barW, height)}
                className={cn("fill-primary transition-opacity", hover !== null && hover !== index && "opacity-40")}
              />
              {secondaryHeight > 0 && (
                <rect
                  x={x}
                  y={PAD.top + plotH - secondaryHeight}
                  width={barW}
                  height={secondaryHeight}
                  className="fill-rose-400"
                  opacity={0.85}
                />
              )}
              {point.axisLabel && (
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                  {point.axisLabel}
                </text>
              )}
              <rect
                x={PAD.left + index * slot}
                y={PAD.top}
                width={slot}
                height={plotH}
                fill="transparent"
                tabIndex={0}
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(index)}
                onBlur={() => setHover(null)}
                aria-label={`${point.label}: ${format(point.value)}`}
              />
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div
          className="bg-foreground text-background pointer-events-none absolute -top-2 rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap shadow-md"
          style={{
            left: `${((PAD.left + hover * slot + slot / 2) / W) * 100}%`,
            transform: `translate(${hover > points.length - 3 ? "-100%" : hover < 2 ? "0" : "-50%"}, -100%)`,
          }}
        >
          <b className="tabular-nums">{format(points[hover].value)}</b> {primaryLabel}
          {secondaryLabel && points[hover].secondary ? (
            <span>
              {" "}
              · {format(points[hover].secondary as number)} {secondaryLabel}
            </span>
          ) : null}
          <span className="opacity-70"> · {points[hover].label}</span>
        </div>
      )}
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.key}>
              <td>{point.label}</td>
              <td>{format(point.value)}</td>
              {secondaryLabel && <td>{format(point.secondary ?? 0)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const RankBars = function ({
  rows,
  emptyText,
}: {
  rows: { label: string; count: number }[];
  emptyText: string;
}) {
  const max = Math.max(...rows.map((row) => row.count), 1);

  if (!rows.length) return <p className="text-muted-foreground text-sm">{emptyText}</p>;

  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
      {rows.map((row, index) => (
        <li key={row.label} className="grid gap-1">
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate">{row.label}</span>
            <b className="tabular-nums">{formatCount(row.count)}</b>
          </div>
          <div className="bg-page h-2 overflow-hidden rounded-full">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(row.count / max) * 100}%` }}
              transition={{ duration: 0.6, delay: index * 0.04, ease: EASE_OUT }}
              className="bg-primary h-full rounded-full"
            />
          </div>
        </li>
      ))}
    </ul>
  );
};
