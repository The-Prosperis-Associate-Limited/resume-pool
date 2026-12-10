"use client";

import { useState } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { AppTabs } from "@/components/shared/app-tabs";
import { Card } from "@/components/ui/card";
import { formatCount } from "@/lib/dashboard";
import type { ActivityDay } from "@/types/dashboard";

type Range = "7" | "30" | "90";

const RANGES: { value: Range; label: string }[] = [
  { value: "7", label: "7d" },
  { value: "30", label: "30d" },
  { value: "90", label: "90d" },
];

const SERIES = [
  { key: "appearances", name: "Appearances", color: "var(--chart-1)" },
  { key: "preview_views", name: "Preview views", color: "var(--chart-3)" },
] as const;

const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const ActivityChart = function ({ activity }: { activity: ActivityDay[] }) {
  const [range, setRange] = useState<Range>("30");
  const days = activity.slice(-Number(range));
  const totals = SERIES.map((entry) => days.reduce((sum, day) => sum + day[entry.key], 0));

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4.5">
        <div>
          <h3 className="text-[15px] font-bold">Profile activity</h3>
          <p className="text-muted-foreground mt-0.5 text-[12.5px]">
            How often you show up in search, and how often employers open your preview
          </p>
        </div>
        <AppTabs<Range>
          value={range}
          onValueChange={setRange}
          tabs={RANGES.map((entry) => ({ value: entry.value, label: entry.label }))}
        />
      </div>
      <div className="px-5 pt-3 pb-4">
        <div className="text-muted-foreground mb-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
          {SERIES.map((entry, index) => (
            <span key={entry.key} className="inline-flex items-center gap-1.5">
              <i className="size-2.5 rounded-[3px]" style={{ background: entry.color }} />
              {entry.name} <b className="text-ink-2 tabular-nums">{formatCount(totals[index])}</b>
            </span>
          ))}
        </div>
        <AreaChart
          height={210}
          labels={days.map((day) => dayLabel(day.day))}
          series={SERIES.map((entry) => ({
            name: entry.name,
            color: entry.color,
            values: days.map((day) => day[entry.key]),
            fill: entry.key === "preview_views" ? 0.08 : undefined,
          }))}
          format={formatCount}
          ariaLabel={`Search appearances and preview views over the last ${range} days`}
        />
      </div>
    </Card>
  );
};
