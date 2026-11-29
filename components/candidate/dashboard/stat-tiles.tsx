"use client";

import { ArrowDownRight, ArrowUpRight, Bookmark, Eye, LockOpen, Search, type LucideIcon } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { formatCount, weekTrend } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { CandidateDashboard } from "@/types/dashboard";

interface Tile {
  label: string;
  icon: LucideIcon;
  value: number;
  foot: React.ReactNode;
  hint: string;
}

const Trend = function ({ tone, label }: ReturnType<typeof weekTrend>) {
  const Icon = tone === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-semibold",
        tone === "up" ? "text-emerald-700" : "text-muted-foreground",
      )}
    >
      {tone !== "flat" && <Icon className="size-3.5" />}
      {label}
    </span>
  );
};

export const StatTiles = function ({ stats }: { stats: CandidateDashboard["stats"] }) {
  const tiles: Tile[] = [
    {
      label: "Search appearances",
      icon: Search,
      value: stats.appearances.total,
      foot: <Trend {...weekTrend(stats.appearances)} />,
      hint: "Times your profile was listed in an employer's search results",
    },
    {
      label: "Preview views",
      icon: Eye,
      value: stats.preview_views.total,
      foot: <Trend {...weekTrend(stats.preview_views)} />,
      hint: "Times an employer opened your anonymised preview",
    },
    {
      label: "CV unlocks",
      icon: LockOpen,
      value: stats.unlocks.total,
      foot: (
        <span className={cn("font-semibold", stats.unlocks.last_7_days ? "text-emerald-700" : "text-muted-foreground")}>
          {stats.unlocks.last_7_days ? `+${stats.unlocks.last_7_days} this week` : "None this week yet"}
        </span>
      ),
      hint: "Companies that paid to see your full CV and contact details",
    },
    {
      label: "Shortlisted",
      icon: Bookmark,
      value: stats.shortlisted.entries,
      foot: (
        <span className="text-muted-foreground font-semibold">
          by {stats.shortlisted.companies} compan{stats.shortlisted.companies === 1 ? "y" : "ies"}
        </span>
      ),
      hint: "Shortlists you're on. Companies stay anonymous until they unlock you",
    },
  ];

  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <StaggerItem key={tile.label} className="rounded-2xl border bg-white p-4 sm:p-5" title={tile.hint}>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold">
            <tile.icon className="text-primary size-3.5" /> {tile.label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
            {formatCount(tile.value)}
          </p>
          <p className="mt-1 text-xs">{tile.foot}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
};
