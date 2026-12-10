"use client";

import { Banknote, LockOpen, Timer, UserRoundCheck } from "lucide-react";
import { motion } from "motion/react";
import { AreaChart } from "@/components/charts/area-chart";
import { StackedBars } from "@/components/charts/stacked-bars";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatNairaFull } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminInsights } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { RankBars } from "./insight-charts";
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

      <motion.div
        variants={{ show: { transition: { staggerChildren: 0.05 } } }}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <StatCard
          label="Live in the pool"
          icon={UserRoundCheck}
          value={pool.live}
          footer={`${formatCount(pool.by_status.PENDING ?? 0)} in review`}
        />
        <StatCard
          label="Unlocks, 30 days"
          icon={LockOpen}
          tone="amber"
          value={unlocks.last_30_days}
          spark={series.map((entry) => entry.unlocks)}
          footer={`${formatCount(series[series.length - 1]?.unlocks ?? 0)} today`}
        />
        <StatCard
          label="Net revenue this month"
          icon={Banknote}
          tone="violet"
          display={formatNairaFull(revenue.this_month.net)}
          spark={revenue.series.map((entry) => entry.net)}
          footer={
            revenue.this_month.refunded ? `${formatNairaFull(revenue.this_month.refunded)} refunded` : "No refunds"
          }
        />
        <StatCard
          label="Median time to review"
          icon={Timer}
          tone="info"
          display={review.median_hours === null ? "–" : `${review.median_hours}h`}
          footer={
            review.p90_hours === null
              ? "No decisions in 30 days"
              : `90% within ${review.p90_hours}h · ${review.decided_last_30_days} decided`
          }
        />
      </motion.div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
        <Section title="Unlocks per day" description="Last 30 days">
          <AreaChart
            ariaLabel="Unlocks per day, last 30 days"
            labels={series.map((entry) => dayLabel(entry.day))}
            series={[{ name: "Unlocks", color: "var(--chart-1)", values: series.map((entry) => entry.unlocks) }]}
            height={200}
          />
        </Section>

        <Section
          title="Revenue by month"
          description={
            <>
              Confirmed transfers, last 6 months · <span className="text-rose">refunds in rose</span>
            </>
          }
        >
          <StackedBars
            ariaLabel="Confirmed revenue and refunds per month, last 6 months"
            labels={revenue.series.map((entry) => monthLabel(entry.month))}
            format={formatNairaFull}
            height={200}
            series={[
              { name: "Confirmed", color: "var(--chart-1)", values: revenue.series.map((entry) => entry.confirmed) },
              { name: "Refunded", color: "var(--chart-5)", values: revenue.series.map((entry) => entry.refunded) },
            ]}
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
