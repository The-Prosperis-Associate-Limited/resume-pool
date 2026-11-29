"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { formatCount } from "@/lib/dashboard";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { ActivityDay } from "@/types/dashboard";

type Series = "appearances" | "preview_views";

const SERIES: { key: Series; label: string; unit: [string, string] }[] = [
  { key: "appearances", label: "Appearances", unit: ["appearance", "appearances"] },
  { key: "preview_views", label: "Preview views", unit: ["view", "views"] },
];

const W = 560;
const H = 180;
const PAD = { top: 12, right: 8, bottom: 26, left: 32 };
const GAP = 2;

const niceMax = (value: number) => {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
};

const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const ActivityChart = function ({ activity }: { activity: ActivityDay[] }) {
  const [series, setSeries] = useState<Series>("appearances");
  const [hover, setHover] = useState<number | null>(null);
  const meta = SERIES.find((entry) => entry.key === series) as (typeof SERIES)[number];

  const values = activity.map((day) => day[series]);
  const max = niceMax(Math.max(...values, 0));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const slot = plotW / activity.length;
  const barW = Math.max(4, slot - GAP * 4);
  const y = (value: number) => PAD.top + plotH - (value / max) * plotH;
  const ticks = [0, max / 2, max];
  const total = values.reduce((sum, value) => sum + value, 0);

  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">Profile activity</p>
          <p className="text-muted-foreground text-xs">
            Last 14 days · {formatCount(total)} {meta.unit[total === 1 ? 0 : 1]}
          </p>
        </div>
        <div role="tablist" aria-label="Activity measure" className="bg-page flex rounded-lg border p-0.5">
          {SERIES.map((entry) => (
            <button
              key={entry.key}
              type="button"
              role="tab"
              aria-selected={series === entry.key}
              onClick={() => setSeries(entry.key)}
              className={cn(
                "relative rounded-md px-3 py-1 text-xs font-semibold transition-colors",
                series === entry.key ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {series === entry.key && (
                <motion.span layoutId="activity-tab" className="absolute inset-0 rounded-md bg-white shadow-sm" />
              )}
              <span className="relative">{entry.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${meta.label} per day`}>
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--border)" strokeWidth="1" />
              <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
                {formatCount(tick)}
              </text>
            </g>
          ))}
          {activity.map((day, index) => {
            const value = day[series];
            const x = PAD.left + index * slot + (slot - barW) / 2;
            const height = Math.max(value ? 2 : 0, PAD.top + plotH - y(value));
            const isToday = index === activity.length - 1;
            return (
              <g key={day.day}>
                <motion.path
                  key={`${series}-${day.day}`}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.025, ease: EASE_OUT }}
                  style={{ transformOrigin: `0px ${PAD.top + plotH}px`, transformBox: "view-box" }}
                  d={roundedTop(x, PAD.top + plotH - height, barW, height)}
                  className={cn("fill-primary transition-opacity", hover !== null && hover !== index && "opacity-40")}
                  fillOpacity={isToday ? 1 : 0.85}
                />
                {(index === 0 || index === 7 || isToday) && (
                  <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                    {isToday ? "Today" : dayLabel(day.day)}
                  </text>
                )}
                <rect
                  x={PAD.left + index * slot}
                  y={PAD.top}
                  width={slot}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHover(index)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(index)}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  aria-label={`${dayLabel(day.day)}: ${value} ${meta.unit[value === 1 ? 0 : 1]}`}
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
              transform: `translate(${hover > activity.length - 4 ? "-100%" : hover < 3 ? "0" : "-50%"}, -100%)`,
            }}
          >
            <b className="tabular-nums">{formatCount(activity[hover][series])}</b>{" "}
            {meta.unit[activity[hover][series] === 1 ? 0 : 1]}
            <span className="opacity-70">
              {" "}
              · {hover === activity.length - 1 ? "Today" : dayLabel(activity[hover].day)}
            </span>
          </div>
        )}
      </div>

      <table className="sr-only">
        <caption>{meta.label} per day, last 14 days</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Appearances</th>
            <th>Preview views</th>
          </tr>
        </thead>
        <tbody>
          {activity.map((day) => (
            <tr key={day.day}>
              <td>{dayLabel(day.day)}</td>
              <td>{day.appearances}</td>
              <td>{day.preview_views}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const roundedTop = (x: number, top: number, width: number, height: number) => {
  if (height <= 0) return "";
  const r = Math.min(4, width / 2, height);
  return `M${x} ${top + height}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + width - r}Q${x + width} ${top} ${x + width} ${top + r}V${top + height}Z`;
};
