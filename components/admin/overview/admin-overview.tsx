"use client";

import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Building2,
  FileSearch,
  Flag,
  LockOpen,
  ShieldAlert,
  UserRoundCheck,
  UserRoundX,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { Donut } from "@/components/charts/donut";
import { Meter } from "@/components/charts/meter";
import { ReviewQueueArt } from "@/components/illustrations/empty-art";
import { CountUp } from "@/components/motion/count-up";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminCounts } from "@/hooks/use-admin-counts";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { formatNairaFull } from "@/lib/billing";
import { formatCount, relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { fadeUp } from "@/lib/motion";
import { formatWait } from "@/lib/review";
import { cn } from "@/lib/utils";
import type { AbuseFlag, AdminActivityKind, AdminOverview as Overview, OverviewPeriod } from "@/types/admin-ops";
import type { AdminPaymentItem } from "@/types/billing";
import type { APIResponse, PaginatedResponse } from "@/types/response";

const PERIODS: { value: OverviewPeriod; label: string }[] = [
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "Quarter" },
];

const PERIOD_WORDS: Record<OverviewPeriod, string> = { "7d": "7 days", "30d": "30 days", "90d": "90 days" };

const PLAN_COLOURS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-2)", "var(--chart-4)", "var(--chart-5)"];

const ACTIVITY: Record<AdminActivityKind, { verb: string; icon: LucideIcon; tone: string }> = {
  APPROVED: { verb: "approved", icon: UserRoundCheck, tone: "bg-success-50 text-success" },
  REJECTED: { verb: "sent back", icon: UserRoundX, tone: "bg-danger-50 text-destructive" },
  PAYMENT_CONFIRMED: { verb: "confirmed a transfer from", icon: Banknote, tone: "bg-brand-50 text-primary" },
  PAYMENT_RETURNED: { verb: "returned a receipt from", icon: Banknote, tone: "bg-highlight-50 text-warn" },
  REPORT_UPHELD: { verb: "upheld a report on", icon: Flag, tone: "bg-danger-50 text-destructive" },
  REPORT_DISMISSED: { verb: "dismissed a report on", icon: Flag, tone: "bg-line-2 text-muted-foreground" },
  FLAG_ACTIONED: { verb: "actioned a flag on", icon: ShieldAlert, tone: "bg-danger-50 text-destructive" },
  FLAG_CLEARED: { verb: "cleared a flag on", icon: ShieldAlert, tone: "bg-line-2 text-muted-foreground" },
  EXTEND: { verb: "extended", icon: BadgeCheck, tone: "bg-info-50 text-info" },
  REFUND: { verb: "recorded a refund on", icon: Banknote, tone: "bg-violet-50 text-violet" },
  SUSPEND: { verb: "suspended", icon: ShieldAlert, tone: "bg-danger-50 text-destructive" },
  REINSTATE: { verb: "reinstated", icon: BadgeCheck, tone: "bg-success-50 text-success" },
};

const change = (value: number, previous: number, invert = false) => {
  if (previous === 0)
    return value > 0 ? { label: "New", trend: invert ? ("down" as const) : ("up" as const) } : undefined;
  const pct = Math.round(((value - previous) / previous) * 100);
  if (pct === 0) return { label: "0%", trend: "flat" as const };
  const up = pct > 0;
  return { label: `${up ? "+" : ""}${pct}%`, trend: up !== invert ? ("up" as const) : ("down" as const) };
};

const dayLabel = (key: string) =>
  new Date(`${key}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const todayLabel = () =>
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" });

export const AdminOverview = function () {
  const { user } = useSession();
  const counts = useAdminCounts();
  const [period, setPeriod] = useState<OverviewPeriod>("30d");
  const { data } = useGetData<APIResponse<Overview>>({
    url: API_ENDPOINTS.admin.overview(period),
    keepPrevious: true,
    staleTime: 60 * 1000,
  });
  const overview = data?.data;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        eyebrow={todayLabel()}
        title={user?.first_name ? `Good to see you, ${user.first_name}` : "Operations overview"}
        description="What needs a decision today, and how the pool and the business are moving."
      >
        <AppTabs tabs={PERIODS} value={period} onValueChange={setPeriod} />
      </PageHeader>

      <Todos counts={counts} />

      {!overview ? (
        <OverviewSkeleton />
      ) : (
        <>
          <Kpis overview={overview} />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <PoolGrowth overview={overview} />
            <PlanMix overview={overview} />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            <TopSearches overview={overview} />
            <AbuseWatch />
            <Activity overview={overview} />
          </div>
        </>
      )}

      <Transfers />
    </div>
  );
};

const Todos = function ({ counts }: { counts: ReturnType<typeof useAdminCounts> }) {
  if (!counts) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-[18px]" />
        ))}
      </div>
    );
  }

  const target = counts.review_turnaround.target_hours;
  const tiles = [
    {
      label: "CVs waiting for review",
      value: counts.reviews_waiting,
      sub: counts.reviews_overdue ? `${counts.reviews_overdue} over ${target}h` : `Target ${target}h`,
      hot: counts.reviews_overdue > 0,
      href: "/admin/reviews",
      icon: FileSearch,
    },
    {
      label: "Bank transfers to confirm",
      value: counts.payments_pending,
      sub: "Match receipts to the account",
      hot: false,
      href: "/admin/payments",
      icon: Banknote,
    },
    {
      label: "Open reports",
      value: counts.reports_open,
      sub: "CVs and conversations",
      hot: false,
      href: "/admin/reports",
      icon: Flag,
    },
    {
      label: "Abuse flags",
      value: counts.abuse_open,
      sub: "Unusual unlock or message rates",
      hot: counts.abuse_open > 0,
      href: "/admin/abuse",
      icon: ShieldAlert,
    },
  ];

  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <StaggerItem key={tile.href}>
          <Link
            href={tile.href}
            className={cn(
              "group bg-card flex h-full flex-col rounded-[18px] border p-4 shadow-xs transition-[border-color,box-shadow] hover:shadow-sm",
              tile.hot && tile.value > 0 ? "border-highlight/40" : "hover:border-faint/40",
            )}
          >
            <span className="text-muted-foreground flex items-center justify-between gap-2 text-[12.5px] font-semibold">
              <span className="min-w-0">{tile.label}</span>
              <tile.icon className={cn("size-4 shrink-0", tile.hot && tile.value > 0 && "text-warn")} />
            </span>
            <b className="mt-2 text-[26px] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
              <CountUp value={tile.value} />
            </b>
            <span className="text-muted-foreground mt-auto flex items-center gap-1 pt-2 text-xs">
              <span className={cn("truncate", tile.hot && tile.value > 0 && "text-warn font-semibold")}>
                {tile.sub}
              </span>
              <ArrowRight className="ml-auto size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
};

const Kpis = function ({ overview }: { overview: Overview }) {
  const { live, paying, revenue, unlocks, rejection_rate: rejection } = overview.kpis;
  const words = PERIOD_WORDS[overview.period];
  const rejectionChange =
    rejection.value !== null && rejection.previous !== null
      ? {
          label: `${rejection.value >= rejection.previous ? "+" : ""}${(rejection.value - rejection.previous).toFixed(1)} pts`,
          trend:
            rejection.value === rejection.previous
              ? ("flat" as const)
              : rejection.value > rejection.previous
                ? ("down" as const)
                : ("up" as const),
        }
      : undefined;

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.05 } } }}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5"
    >
      <StatCard
        label="Live candidates"
        icon={UserRoundCheck}
        value={live.value}
        delta={live.added ? { label: `+${formatCount(live.added)}`, trend: "up" } : undefined}
        spark={live.series}
        footer={`${formatCount(live.added)} approved in ${words}`}
      />
      <StatCard
        label="Paying companies"
        icon={Building2}
        tone="info"
        value={paying.value}
        delta={change(paying.value, paying.previous)}
        spark={paying.series}
        footer={`${formatCount(paying.previous)} ${words} ago`}
      />
      <StatCard
        label="Revenue"
        icon={Banknote}
        tone="violet"
        display={formatNairaFull(revenue.value)}
        delta={change(revenue.value, revenue.previous)}
        spark={revenue.series}
        footer={`Confirmed in ${words}`}
      />
      <StatCard
        label="Unlocks"
        icon={LockOpen}
        tone="amber"
        value={unlocks.value}
        delta={change(unlocks.value, unlocks.previous)}
        spark={unlocks.series}
        footer={`In ${words}`}
      />
      <StatCard
        label="Rejection rate"
        icon={UserRoundX}
        tone="rose"
        className="col-span-2 md:col-span-1"
        display={rejection.value === null ? "–" : `${rejection.value}%`}
        delta={rejectionChange}
        spark={rejection.series}
        footer={`${formatCount(rejection.decided)} decided in ${words}`}
      />
    </motion.div>
  );
};

const PoolGrowth = function ({ overview }: { overview: Overview }) {
  const { submitted, approved } = overview.pool_growth;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <Card className="h-full gap-4 p-4 sm:p-5">
        <CardHead
          title="Pool growth"
          sub={`CVs submitted for review against CVs approved, ${PERIOD_WORDS[overview.period]}`}
          aside={
            <div className="text-muted-foreground hidden items-center gap-3 text-xs font-semibold sm:flex">
              <Legend colour="var(--chart-1)" label={`Approved ${formatCount(approved.reduce((a, b) => a + b, 0))}`} />
              <Legend
                colour="var(--chart-3)"
                label={`Submitted ${formatCount(submitted.reduce((a, b) => a + b, 0))}`}
              />
            </div>
          }
        />
        <AreaChart
          ariaLabel="CVs submitted and approved per day"
          labels={overview.days.map(dayLabel)}
          series={[
            { name: "Submitted", color: "var(--chart-3)", values: submitted, fill: 0.08 },
            { name: "Approved", color: "var(--chart-1)", values: approved },
          ]}
        />
      </Card>
    </motion.div>
  );
};

const Legend = function ({ colour, label }: { colour: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="size-2 rounded-full" style={{ background: colour }} />
      {label}
    </span>
  );
};

const PlanMix = function ({ overview }: { overview: Overview }) {
  const { plans, cap_hitters: hitters, cap_days: capDays } = overview.plan_mix;
  const total = plans.reduce((sum, plan) => sum + plan.companies, 0);

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <Card className="h-full gap-4 p-4 sm:p-5">
        <CardHead title="Plan mix" sub="Companies on an active plan today" />
        {total === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">No company is on a plan yet.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-5">
            <Donut
              ariaLabel="Active plans by plan"
              size={140}
              segments={plans.map((plan, index) => ({
                name: plan.plan_name,
                value: plan.companies,
                color: PLAN_COLOURS[index % PLAN_COLOURS.length],
              }))}
            >
              <b className="text-2xl font-extrabold tracking-tight">{formatCount(total)}</b>
              <span className="text-muted-foreground text-xs">companies</span>
            </Donut>
            <ul className="grid min-w-40 flex-1 gap-2.5 text-[13px]">
              {plans.map((plan, index) => (
                <li key={`${plan.plan_name}-${plan.daily_unlocks}`} className="flex items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-[3px]"
                    style={{ background: PLAN_COLOURS[index % PLAN_COLOURS.length] }}
                  />
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    {plan.plan_name}{" "}
                    <span className="text-muted-foreground font-normal">· {plan.daily_unlocks}/day</span>
                  </span>
                  <b className="tabular-nums">{formatCount(plan.companies)}</b>
                  <span className="text-muted-foreground w-9 text-right text-xs tabular-nums">
                    {Math.round((plan.companies / total) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {hitters > 0 && (
          <Notice tone="info" className="mt-auto">
            {formatCount(hitters)} {hitters === 1 ? "company" : "companies"} used their whole daily allowance on{" "}
            {capDays}+ days in the last {PERIOD_WORDS[overview.period]}: a sign they need a bigger plan.
          </Notice>
        )}
      </Card>
    </motion.div>
  );
};

const TopSearches = function ({ overview }: { overview: Overview }) {
  const searches = overview.top_searches;
  const most = Math.max(1, ...searches.map((entry) => entry.searches));

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <Card className="h-full gap-4 p-4 sm:p-5">
        <CardHead title="Most searched roles" sub={`Keyword searches by employers, ${PERIOD_WORDS[overview.period]}`} />
        {searches.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">No keyword searches in this period.</p>
        ) : (
          <ul className="grid gap-3.5">
            {searches.map((entry, index) => {
              const thin = entry.live < entry.searches / 2;
              return (
                <li key={entry.term} className="grid gap-1.5">
                  <p className="flex items-baseline gap-2 text-[13px]">
                    <b className="min-w-0 flex-1 truncate capitalize">{entry.term}</b>
                    <span className="tabular-nums">{formatCount(entry.searches)}</span>
                    <span
                      className={cn("text-xs tabular-nums", thin ? "text-warn font-semibold" : "text-muted-foreground")}
                    >
                      {formatCount(entry.live)} live CVs
                    </span>
                  </p>
                  <Meter
                    value={(entry.searches / most) * 100}
                    delay={index * 0.06}
                    label={`${entry.term}: ${entry.searches} searches`}
                    fillClassName={thin ? "bg-highlight" : undefined}
                  />
                </li>
              );
            })}
          </ul>
        )}
        {searches.some((entry) => entry.live < entry.searches / 2) && (
          <p className="text-muted-foreground mt-auto text-xs">
            Amber roles are searched more than twice as often as there are live CVs to match.
          </p>
        )}
      </Card>
    </motion.div>
  );
};

const AbuseWatch = function () {
  const { data } = useGetData<PaginatedResponse<AbuseFlag>>({
    url: `${API_ENDPOINTS.admin.abuse}?page=1&limit=4&status=OPEN`,
    staleTime: 30 * 1000,
  });
  const flags = data?.data;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <Card className="h-full gap-4 p-4 sm:p-5">
        <CardHead
          title="Abuse watch"
          sub="Open flags, highest first against their threshold"
          aside={
            <Link href="/admin/abuse" className="text-primary shrink-0 text-xs font-semibold">
              All flags
            </Link>
          }
        />
        {!flags ? (
          <Skeleton className="h-40 rounded-xl" />
        ) : flags.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">No company has crossed a threshold.</p>
        ) : (
          <ul className="grid gap-3">
            {[...flags]
              .sort((a, b) => b.observed / b.threshold - a.observed / a.threshold)
              .map((flag, index) => (
                <li key={flag.id}>
                  <Link href={`/admin/companies/${flag.company.id}`} className="group grid gap-1.5">
                    <p className="flex items-baseline gap-2 text-[13px]">
                      <b className="min-w-0 flex-1 truncate group-hover:underline">{flag.company.name}</b>
                      <span className="text-destructive text-xs font-bold tabular-nums">
                        {flag.observed} / {flag.threshold}
                      </span>
                    </p>
                    <p className="text-muted-foreground truncate text-xs">{flag.label}</p>
                    <Meter
                      value={Math.min(100, (flag.observed / (flag.threshold * 2)) * 100)}
                      delay={index * 0.06}
                      label={`${flag.observed} against a threshold of ${flag.threshold}`}
                      fillClassName="bg-destructive"
                    />
                  </Link>
                </li>
              ))}
          </ul>
        )}
      </Card>
    </motion.div>
  );
};

const Activity = function ({ overview }: { overview: Overview }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="lg:col-span-2 2xl:col-span-1">
      <Card className="h-full gap-4 p-4 sm:p-5">
        <CardHead title="Admin activity" sub="The latest decisions across the team" />
        {overview.activity.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">No decisions yet.</p>
        ) : (
          <Stagger step={0.04} className="relative grid gap-3.5">
            <span className="bg-line-2 absolute top-3 bottom-3 left-3.75 w-px" aria-hidden />
            {overview.activity.map((entry, index) => {
              const kind = ACTIVITY[entry.kind];
              return (
                <StaggerItem key={`${entry.kind}-${entry.at}-${index}`} className="relative flex gap-3">
                  <span
                    className={cn(
                      "grid size-7.5 shrink-0 place-items-center rounded-full ring-4 ring-white",
                      kind.tone,
                    )}
                  >
                    <kind.icon className="size-3.5" />
                  </span>
                  <p className="min-w-0 flex-1 text-[13px] leading-snug">
                    <b>{entry.is_you ? "You" : (entry.actor ?? "An admin")}</b> {kind.verb}{" "}
                    <Link href={entry.href} className="font-semibold break-words hover:underline">
                      {entry.subject}
                    </Link>
                    <span className="text-muted-foreground block text-xs">{relativeTime(entry.at)}</span>
                  </p>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </Card>
    </motion.div>
  );
};

const Transfers = function () {
  const { data } = useGetData<PaginatedResponse<AdminPaymentItem>>({
    url: `${API_ENDPOINTS.admin.payments}?limit=5`,
    staleTime: 15 * 1000,
  });
  const items = data?.data;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <Card className="gap-0 overflow-hidden p-0">
        <CardHead
          className="border-b p-4 sm:px-5"
          title="Bank transfers to confirm"
          sub="Oldest first. Match each receipt to the Prosperis account before confirming."
          aside={
            <Button asChild variant="secondary" size="sm" className="shrink-0">
              <Link href="/admin/payments">Open queue</Link>
            </Button>
          }
        />
        {!items ? (
          <Skeleton className="m-4 h-32 rounded-xl" />
        ) : items.length === 0 ? (
          <EmptyState
            art={<ReviewQueueArt className="size-20" />}
            title="Nothing to confirm"
            description="New receipts appear here the moment a company uploads one."
            className="border-0"
          />
        ) : (
          <>
            <table className="hidden w-full text-left text-[13px] md:table">
              <thead className="text-muted-foreground bg-page text-[11.5px] font-bold tracking-[0.06em] uppercase">
                <tr>
                  <th className="px-5 py-2.5 font-bold">Company</th>
                  <th className="px-3 py-2.5 font-bold">Plan</th>
                  <th className="px-3 py-2.5 font-bold">Amount</th>
                  <th className="px-3 py-2.5 font-bold">Waiting</th>
                  <th className="px-5 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-page transition-colors">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-2.5">
                        <InitialsAvatar name={item.company.name} size="sm" />
                        <b className="truncate">{item.company.name}</b>
                      </span>
                    </td>
                    <td className="px-3 py-3">{item.subscription.plan_name}</td>
                    <td className="px-3 py-3 font-semibold tabular-nums">
                      {formatNairaFull(item.subscription.amount)}
                    </td>
                    <td className="text-muted-foreground px-3 py-3 tabular-nums">{formatWait(item.waiting_hours)}</td>
                    <td className="px-5 py-3 text-right">
                      <Button asChild variant="soft" size="xs">
                        <Link href={`/admin/payments/${item.id}`}>Check receipt</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y md:hidden">
              {items.map((item) => (
                <li key={item.id}>
                  <Link href={`/admin/payments/${item.id}`} className="flex items-center gap-3 px-4 py-3">
                    <InitialsAvatar name={item.company.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-[13px]">{item.company.name}</b>
                      <span className="text-muted-foreground block text-xs">
                        {item.subscription.plan_name} · waiting {formatWait(item.waiting_hours)}
                      </span>
                    </span>
                    <b className="text-[13px] tabular-nums">{formatNairaFull(item.subscription.amount)}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </motion.div>
  );
};

const OverviewSkeleton = function () {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-34 rounded-[18px]" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-80 rounded-[18px]" />
        <Skeleton className="h-80 rounded-[18px]" />
      </div>
    </>
  );
};
