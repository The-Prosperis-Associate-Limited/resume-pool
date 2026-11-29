"use client";

import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatNairaFull } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminInsights } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { BarChart, RankBars } from "./insight-charts";
import { PageHeader, Section } from "./list-controls";

const STATUS_ORDER: [string, string][] = [
  ["LIVE", "Live"],
  ["PENDING", "In review"],
  ["REJECTED", "Needs changes"],
  ["PAUSED", "Paused"],
  ["HIRED", "Hired"],
  ["UNSUBMITTED", "Not submitted"],
  ["REMOVED", "Removed"],
];

const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const monthLabel = (key: string) =>
  new Date(`${key}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "2-digit" });

const Tile = function ({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <StaggerItem className="rounded-2xl border bg-white p-4">
      <p className="text-muted-foreground text-[13px]">{label}</p>
      <p className={cn("mt-1 text-2xl font-extrabold tabular-nums", tone)}>{value}</p>
      {sub && <p className="text-faint text-xs">{sub}</p>}
    </StaggerItem>
  );
};

export const InsightsView = function () {
  const { data } = useGetData<APIResponse<AdminInsights>>({ url: API_ENDPOINTS.admin.insights, staleTime: 60 * 1000 });
  const insights = data?.data;

  if (!insights) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <PageHeader title="Insights" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-22 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  const { pool, unlocks, revenue, review, clients } = insights;
  const series = unlocks.series;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Insights"
        description="The pool, what clients unlock and pay, and how fast we review. Days are Lagos days."
      />

      <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile
          label="Live in the pool"
          value={formatCount(pool.live)}
          sub={`${formatCount(pool.by_status.PENDING ?? 0)} in review`}
        />
        <Tile
          label="Unlocks, 30 days"
          value={formatCount(unlocks.last_30_days)}
          sub={`${formatCount(series[series.length - 1]?.unlocks ?? 0)} today`}
        />
        <Tile
          label="Net revenue this month"
          value={formatNairaFull(revenue.this_month.net)}
          sub={revenue.this_month.refunded ? `${formatNairaFull(revenue.this_month.refunded)} refunded` : "No refunds"}
        />
        <Tile
          label="Median time to review"
          value={review.median_hours === null ? "–" : `${review.median_hours}h`}
          sub={
            review.p90_hours === null
              ? "No decisions in 30 days"
              : `90% within ${review.p90_hours}h · ${review.decided_last_30_days} decided`
          }
        />
      </Stagger>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
        <Section title="Unlocks per day" description="Last 30 days">
          <BarChart
            ariaLabel="Unlocks per day, last 30 days"
            primaryLabel="unlocks"
            points={series.map((entry, index) => ({
              key: entry.day,
              label: index === series.length - 1 ? "Today" : dayLabel(entry.day),
              axisLabel:
                index === 0 || index === 15 || index === series.length - 1
                  ? index === series.length - 1
                    ? "Today"
                    : dayLabel(entry.day)
                  : undefined,
              value: entry.unlocks,
            }))}
          />
        </Section>

        <Section
          title="Revenue by month"
          description={
            <>
              Confirmed transfers, last 6 months · <span className="text-rose-600">refunds in red</span>
            </>
          }
        >
          <BarChart
            ariaLabel="Confirmed revenue per month, last 6 months"
            primaryLabel="confirmed"
            secondaryLabel="refunded"
            format={formatNairaFull}
            points={revenue.series.map((entry) => ({
              key: entry.month,
              label: monthLabel(entry.month),
              axisLabel: monthLabel(entry.month),
              value: entry.confirmed,
              secondary: entry.refunded,
            }))}
          />
        </Section>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
        <Section title="Live pool by role" description="Top 10 first target roles">
          <RankBars rows={pool.by_role} emptyText="No live profiles yet." />
        </Section>
        <Section title="Live pool by state" description="Top 10">
          <RankBars rows={pool.by_location} emptyText="No live profiles yet." />
        </Section>
        <Section title="Profiles by status">
          <RankBars
            rows={STATUS_ORDER.map(([key, label]) => ({
              label,
              count: pool.by_status[key as keyof typeof pool.by_status] ?? 0,
            })).filter((row) => row.count > 0)}
            emptyText="No profiles yet."
          />
        </Section>
      </div>

      <Section
        title="Clients"
        description={`${formatCount(clients.companies)} companies · ${formatCount(clients.verified)} verified · ${formatCount(clients.suspended)} suspended`}
      >
        <RankBars
          rows={clients.active_plans.map((entry) => ({ label: entry.plan_name, count: entry.count }))}
          emptyText="No company is on a plan right now."
        />
      </Section>
    </div>
  );
};
