"use client";

import { Bookmark, Eye, LockOpen, Search } from "lucide-react";
import { Stagger } from "@/components/motion/motion-primitives";
import { StatCard } from "@/components/shared/stat-card";
import { formatCount } from "@/lib/dashboard";
import type { ActivityDay, CandidateDashboard, WeeklyStat } from "@/types/dashboard";

const SPARK_DAYS = 30;

const delta = ({ last_7_days, previous_7_days }: WeeklyStat) => {
  if (previous_7_days === 0) {
    return last_7_days > 0
      ? { label: `+${formatCount(last_7_days)} this week`, trend: "up" as const }
      : { label: "None this week", trend: "flat" as const };
  }
  const change = Math.round(((last_7_days - previous_7_days) / previous_7_days) * 100);
  if (change === 0) return { label: "Flat", trend: "flat" as const };
  return {
    label: `${change > 0 ? "↑" : "↓"} ${Math.abs(change)}%`,
    trend: change > 0 ? ("up" as const) : ("down" as const),
  };
};

const running = (activity: ActivityDay[], key: "unlocks" | "shortlists") => {
  let total = 0;
  return activity.map((day) => (total += day[key]));
};

interface Props {
  stats: CandidateDashboard["stats"];
  activity: ActivityDay[];
}

export const StatTiles = function ({ stats, activity }: Props) {
  const recent = activity.slice(-SPARK_DAYS);

  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Search appearances"
        icon={Search}
        value={stats.appearances.total}
        delta={delta(stats.appearances)}
        spark={recent.map((day) => day.appearances)}
      />
      <StatCard
        label="Preview views"
        icon={Eye}
        tone="info"
        value={stats.preview_views.total}
        delta={delta(stats.preview_views)}
        spark={recent.map((day) => day.preview_views)}
      />
      <StatCard
        label="CV unlocks"
        icon={LockOpen}
        tone="amber"
        value={stats.unlocks.total}
        delta={
          stats.unlocks.last_7_days
            ? { label: `+${formatCount(stats.unlocks.last_7_days)} this week`, trend: "up" }
            : { label: "None this week", trend: "flat" }
        }
        spark={running(recent, "unlocks")}
      />
      <StatCard
        label="Shortlisted"
        icon={Bookmark}
        tone="violet"
        value={stats.shortlisted.entries}
        delta={{
          label: `by ${formatCount(stats.shortlisted.companies)} compan${stats.shortlisted.companies === 1 ? "y" : "ies"}`,
          trend: "flat",
        }}
        spark={running(recent, "shortlists")}
      />
    </Stagger>
  );
};
