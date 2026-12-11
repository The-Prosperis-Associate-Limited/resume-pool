"use client";

import {
  BadgeCheck,
  CalendarClock,
  CalendarRange,
  Hourglass,
  PieChart,
  Receipt,
  SlidersHorizontal,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Donut } from "@/components/charts/donut";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { CompanyTile } from "@/components/shared/initials-avatar";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { ADJUSTMENT_LABEL, PLAN_COLOURS } from "@/lib/admin-ops";
import { formatDate, formatNairaFull, periodOf } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type {
  AdminSubscriptionListItem,
  AdminSubscriptionShow,
  AdminSubscriptionSort,
  AdminSubscriptionSummary,
  SubscriptionStatus,
} from "@/types/billing";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import {
  COLUMN,
  DETAIL_GRID,
  FilterChips,
  ListCard,
  PageHeader,
  SearchBox,
  useDebouncedSearch,
} from "../ops/list-controls";

type Filter = "ALL" | SubscriptionStatus | AdminSubscriptionShow;

const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,1.7fr)_7rem_minmax(0,1.25fr)_minmax(0,1.1fr)] md:items-center md:gap-4";

const termLine = (entry: {
  plan_name: string;
  billing_period: AdminSubscriptionListItem["billing_period"];
  is_upgrade: boolean;
}) => `${entry.plan_name} ${entry.is_upgrade ? "upgrade" : periodOf(entry.billing_period).label.toLowerCase()}`;

const Period = function ({ entry }: { entry: AdminSubscriptionListItem }) {
  if (!entry.starts_at) {
    return <p className="text-muted-foreground text-xs">Ordered {formatDate(entry.created_at, false)}</p>;
  }
  return (
    <div className="min-w-0">
      <p className="text-ink-2 text-xs">
        {formatDate(entry.starts_at, false)} – {formatDate(entry.ends_at)}
      </p>
      {entry.days_left !== null && (
        <p
          className={cn(
            "mt-0.5 text-[11.5px] font-semibold",
            entry.days_left <= 7 ? "text-warn" : "text-muted-foreground",
          )}
        >
          {entry.days_left === 0 ? "Ends today" : `${entry.days_left} day${entry.days_left === 1 ? "" : "s"} left`}
        </p>
      )}
    </div>
  );
};

const SubscriptionRow = function ({ entry }: { entry: AdminSubscriptionListItem }) {
  return (
    <Link
      href={`/admin/subscriptions/${entry.reference}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex items-start justify-between gap-3 md:block">
        <div className="flex min-w-0 items-center gap-3">
          <CompanyTile name={entry.company.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-bold">{entry.company.name}</p>
            <p className="text-muted-foreground truncate text-xs">
              <span className="font-mono">{entry.reference}</span> · {termLine(entry)}
            </p>
          </div>
        </div>
        <StatusBadge kind="subscription" status={entry.status} className="md:hidden" />
      </div>
      <p className="mt-2 text-[15px] font-extrabold tabular-nums md:mt-0">{formatNairaFull(entry.amount)}</p>
      <div className="mt-1 md:mt-0">
        <Period entry={entry} />
      </div>
      <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 md:mt-0 md:block">
        <StatusBadge kind="subscription" status={entry.status} className="hidden w-fit md:inline-flex" />
        <p className="text-muted-foreground text-xs md:mt-1">
          {entry.daily_unlocks}/day · {formatCount(entry.unlocks)} unlock{entry.unlocks === 1 ? "" : "s"}
          {entry.receipts > 1 ? ` · ${entry.receipts} receipts` : ""}
        </p>
      </div>
    </Link>
  );
};

const Stats = function ({ summary }: { summary: AdminSubscriptionSummary }) {
  const { counts } = summary;
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Live plans"
        icon={CalendarRange}
        value={counts.live}
        footer={
          counts.ending
            ? `${counts.ending} ending within ${summary.soon_days} days`
            : `None ending within ${summary.soon_days} days`
        }
      />
      <StatCard
        label={`Confirmed, ${summary.recent_days} days`}
        icon={BadgeCheck}
        tone="info"
        value={summary.confirmed_30d.count}
        spark={summary.weekly.map((week) => week.confirmed)}
        footer={formatNairaFull(summary.confirmed_30d.amount)}
      />
      <StatCard
        label="Waiting on payment"
        icon={Hourglass}
        tone="amber"
        value={counts.awaiting_payment + counts.payment_review}
        footer={`${counts.payment_review} with a receipt to check`}
      />
      <StatCard
        label={`Refunded, ${summary.recent_days} days`}
        icon={Undo2}
        tone="rose"
        display={formatNairaFull(summary.refunded_30d)}
        footer={`${formatCount(counts.refunded)} order${counts.refunded === 1 ? "" : "s"} refunded in all`}
      />
    </Stagger>
  );
};

const EndingCard = function ({ summary }: { summary: AdminSubscriptionSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <CalendarClock className="text-warn" /> Ending soon
          </>
        }
        sub={`Live plans ending within ${summary.soon_days} days`}
      />
      {summary.ending.length ? (
        <ul className="mt-3 grid gap-1">
          {summary.ending.map((row) => (
            <li key={row.reference}>
              <Link
                href={`/admin/subscriptions/${row.reference}`}
                className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5"
              >
                <CompanyTile name={row.company} size="xs" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold">{row.company}</span>
                  <span className="text-muted-foreground block truncate text-[11.5px]">
                    {row.plan_name} · ends {formatDate(row.ends_at, false)}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    row.renewal === "booked"
                      ? "bg-success-50 text-success"
                      : row.renewal === "waiting"
                        ? "bg-info-50 text-info"
                        : "bg-warn-50 text-warn",
                  )}
                >
                  {row.renewal === "booked" ? "Renewed" : row.renewal === "waiting" ? "Order open" : "No renewal"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No plan ends within {summary.soon_days} days.</p>
      )}
    </Card>
  );
};

const TermCard = function ({ summary }: { summary: AdminSubscriptionSummary }) {
  const total = summary.period_mix.reduce((sum, row) => sum + row.count, 0);
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <PieChart className="text-primary" /> Live plans by term
          </>
        }
        sub="How long the plans running today were bought for"
      />
      {total === 0 ? (
        <p className="text-muted-foreground mt-3 text-[13px]">No plan is live today.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Donut
              ariaLabel="Live plans by billing term"
              size={112}
              stroke={16}
              segments={summary.period_mix.map((row, index) => ({
                name: periodOf(row.name).label,
                value: row.count,
                color: PLAN_COLOURS[index % PLAN_COLOURS.length],
              }))}
            >
              <b className="text-xl font-extrabold tracking-tight">{formatCount(total)}</b>
              <span className="text-muted-foreground text-[11px]">live</span>
            </Donut>
            <ul className="grid min-w-32 flex-1 gap-2 text-[13px]">
              {summary.period_mix.map((row, index) => (
                <li key={row.name} className="flex items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-[3px]"
                    style={{ background: PLAN_COLOURS[index % PLAN_COLOURS.length] }}
                  />
                  <span className="min-w-0 flex-1 truncate font-semibold">{periodOf(row.name).label}</span>
                  <b className="tabular-nums">{formatCount(row.count)}</b>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {summary.plan_mix.map((row) => (
              <span key={row.name} className="bg-page rounded-full border px-2 py-0.5 text-[11.5px] font-semibold">
                {row.name} <span className="text-muted-foreground tabular-nums">{row.count}</span>
              </span>
            ))}
          </div>
        </>
      )}
    </Card>
  );
};

const WeeklyCard = function ({ summary }: { summary: AdminSubscriptionSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Orders per week" sub="Placed and confirmed, last 12 weeks" />
      <div className="mt-4">
        <StackedBars
          height={140}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "Placed", color: "var(--chart-3)", values: summary.weekly.map((week) => week.ordered) },
            { name: "Confirmed", color: "var(--chart-1)", values: summary.weekly.map((week) => week.confirmed) },
          ]}
          ariaLabel="Orders placed and confirmed each week, last 12 weeks"
        />
      </div>
    </Card>
  );
};

const AdjustmentsCard = function ({ summary }: { summary: AdminSubscriptionSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <SlidersHorizontal className="text-primary" /> Recent adjustments
          </>
        }
        sub="Extensions, refunds and suspensions"
      />
      {summary.adjustments.length ? (
        <ul className="mt-3 grid gap-2.5">
          {summary.adjustments.map((entry) => (
            <li key={entry.id} className="text-[13px]">
              <Link href={`/admin/subscriptions/${entry.reference}`} className="hover:text-primary font-semibold">
                {ADJUSTMENT_LABEL[entry.kind]} {entry.company}
              </Link>
              <p className="text-muted-foreground text-[11.5px]">
                {entry.days ? `${entry.days} day${entry.days === 1 ? "" : "s"} · ` : ""}
                {entry.amount !== null ? `${formatNairaFull(entry.amount)} · ` : ""}
                {entry.by ?? "An admin"} · {formatDate(entry.at, false)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No adjustments yet.</p>
      )}
    </Card>
  );
};

export const SubscriptionList = function () {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [sort, setSort] = useState<AdminSubscriptionSort>("newest");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", sort });
  if (filter === "ending" || filter === "upgrades") params.set("show", filter);
  else if (filter !== "ALL") params.set("status", filter);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminSubscriptionListItem>>({
    url: `${API_ENDPOINTS.admin.subscriptions}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<AdminSubscriptionSummary>>({
    url: API_ENDPOINTS.admin.subscriptionsSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const counts = summary?.counts;
  const filtered = filter !== "ALL" || !!search;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Subscriptions"
        description="Every order and plan. Open one to attach a receipt that came by email or WhatsApp, extend a plan or record a refund."
      />

      {summary ? (
        <Stats summary={summary} />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-[18px]" />
          ))}
        </div>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchBox value={typed} onChange={setTyped} placeholder="Company or SUB reference" />
            <AppTabs<AdminSubscriptionSort>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={[
                { value: "newest", label: "Newest" },
                { value: "ending", label: "Ending first" },
                { value: "amount", label: "Largest" },
              ]}
              value={sort}
              onValueChange={(value) => {
                setSort(value);
                setPage(1);
              }}
            />
          </div>
          <FilterChips<Filter>
            options={[
              { value: "ALL", label: "All", count: counts?.all },
              { value: "ACTIVE", label: "Active", count: counts?.active },
              { value: "ending", label: "Ending soon", count: counts?.ending },
              { value: "AWAITING_PAYMENT", label: "Awaiting payment", count: counts?.awaiting_payment },
              { value: "PAYMENT_REVIEW", label: "Being checked", count: counts?.payment_review },
              { value: "upgrades", label: "Upgrades", count: counts?.upgrades },
              { value: "EXPIRED", label: "Ended", count: counts?.expired },
              { value: "CANCELLED", label: "Cancelled", count: counts?.cancelled },
              { value: "SUSPENDED", label: "Suspended", count: counts?.suspended },
              { value: "REFUNDED", label: "Refunded", count: counts?.refunded },
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={filtered ? "Nothing matches" : "No orders yet"}
              description={
                filtered ? "Try another filter or search." : "Orders appear here once a company picks a plan."
              }
            />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Company and order</span>
                  <span>Amount</span>
                  <span>Period</span>
                  <span>State and use</span>
                </div>
                <Stagger key={`${filter}-${sort}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((entry) => (
                    <StaggerItem key={entry.reference}>
                      <SubscriptionRow entry={entry} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </ListCard>
              <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
            </>
          )}
        </div>

        <div className={COLUMN}>
          {summary ? (
            <>
              <EndingCard summary={summary} />
              <TermCard summary={summary} />
              <WeeklyCard summary={summary} />
              <AdjustmentsCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
