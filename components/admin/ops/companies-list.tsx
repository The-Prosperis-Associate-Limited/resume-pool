"use client";

import { BadgeCheck, Building2, CalendarClock, CreditCard, Hourglass, PieChart, Trophy, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Donut } from "@/components/charts/donut";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatRelative, PLAN_COLOURS } from "@/lib/admin-ops";
import { formatDate, formatNairaFull } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type {
  AdminCompanyItem,
  AdminCompanyShow,
  AdminCompanySort,
  AdminCompanySummary,
  CompanyRenewal,
} from "@/types/admin-ops";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, FilterChips, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "./list-controls";

const DAY_MS = 24 * 60 * 60 * 1000;

const SORTS: { value: AdminCompanySort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "unlocks", label: "Most unlocks" },
  { value: "name", label: "A–Z" },
];

export const RENEWAL_LOOK: Record<CompanyRenewal, { label: string; tone: string }> = {
  QUEUED: { label: "Renewal paid", tone: "bg-success-50 text-success" },
  AWAITING_PAYMENT: { label: "Renewal awaiting payment", tone: "bg-info-50 text-info" },
  PAYMENT_REVIEW: { label: "Renewal receipt to check", tone: "bg-warn-50 text-warn" },
};

const ROW_GRID = "md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_4.5rem_4.5rem_5.5rem] md:items-center md:gap-4";

const daysUntil = (iso: string | null) => (iso ? Math.ceil((new Date(iso).getTime() - Date.now()) / DAY_MS) : null);

const Tag = function ({ label, tone }: { label: string; tone: string }) {
  return <span className={cn("rounded-full px-1.75 py-px text-[10.5px] font-bold", tone)}>{label}</span>;
};

const Signals = function ({ company, endingDays }: { company: AdminCompanyItem; endingDays: number }) {
  const left = daysUntil(company.current_plan?.ends_at ?? null);
  const tags = [
    company.suspended_at && { label: "Suspended", tone: "bg-danger-50 text-destructive" },
    company.open_flags > 0 && {
      label: `${company.open_flags} open ${company.open_flags === 1 ? "flag" : "flags"}`,
      tone: "bg-warn-50 text-warn",
    },
    !company.suspended_at &&
      left !== null &&
      left <= endingDays && {
        label: left <= 1 ? "Ends within a day" : `Ends in ${left} days`,
        tone: "bg-warn-50 text-warn",
      },
    company.renewal && RENEWAL_LOOK[company.renewal],
    !company.verified_at && { label: "Unverified", tone: "bg-line-2 text-muted-foreground" },
  ].filter((tag): tag is { label: string; tone: string } => !!tag);
  if (!tags.length) return null;
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {tags.map((tag) => (
        <Tag key={tag.label} {...tag} />
      ))}
    </span>
  );
};

const CompanyRow = function ({ company, endingDays }: { company: AdminCompanyItem; endingDays: number }) {
  const plan = company.current_plan;
  return (
    <Link
      href={`/admin/companies/${company.id}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <InitialsAvatar name={company.name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[13.5px] font-bold">{company.name}</span>
            {company.verified_at && <BadgeCheck className="text-primary size-4 shrink-0" aria-label="Verified" />}
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {company.verified_domain ?? "No verified domain"} · joined {formatDate(company.created_at, false)}
          </p>
          <Signals company={company} endingDays={endingDays} />
        </div>
      </div>
      <div className="mt-2 flex min-w-0 items-center gap-2 md:mt-0">
        <span
          className={cn(
            "shrink-0 rounded-full px-1.75 py-px text-[10.5px] font-bold",
            plan ? "bg-brand-50 text-primary" : "bg-line-2 text-muted-foreground",
          )}
        >
          {plan?.plan_name ?? "No plan"}
        </span>
        {plan && (
          <span className="text-muted-foreground truncate text-xs">
            {plan.daily_unlocks}/day · to {formatDate(plan.ends_at, false)}
          </span>
        )}
      </div>
      <p className="text-ink-2 mt-1 text-xs tabular-nums md:mt-0 md:text-[13px]">
        <span className="md:hidden">Seats </span>
        <b>{company.seats_used}</b>
        {plan ? <span className="text-muted-foreground"> of {plan.seats}</span> : null}
        <span className="text-muted-foreground md:hidden">
          {" "}
          · {formatCount(company.unlocks_30d)} {company.unlocks_30d === 1 ? "unlock" : "unlocks"} in 30 days ·{" "}
          {company.last_active ? `active ${formatRelative(company.last_active)}` : "never signed in"}
        </span>
      </p>
      <p className="text-ink-2 hidden text-[13px] tabular-nums md:block">
        <b>{formatCount(company.unlocks_30d)}</b>
        <span className="text-subtle text-[11px]"> / {formatCount(company.unlocks)}</span>
      </p>
      <p className="text-muted-foreground hidden text-[13px] md:block">
        {company.last_active ? formatRelative(company.last_active) : "–"}
      </p>
    </Link>
  );
};

const EndingCard = function ({ summary }: { summary: AdminCompanySummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <CalendarClock className="text-warn" /> Plans ending soon
          </>
        }
        sub={`Within ${summary.ending_days} days. Plans don't renew on their own.`}
      />
      {summary.ending_soon.length ? (
        <ul className="mt-3 grid">
          {summary.ending_soon.map((entry) => {
            const left = daysUntil(entry.ends_at) ?? 0;
            return (
              <li key={entry.reference}>
                <Link
                  href={`/admin/companies/${entry.company.id}`}
                  className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-[10px] px-2 py-2 transition-colors"
                >
                  <InitialsAvatar name={entry.company.name} size="xs" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{entry.company.name}</span>
                    <span className="text-muted-foreground block truncate text-[11.5px]">
                      {entry.plan_name} · {formatDate(entry.ends_at, false)}
                    </span>
                    {entry.renewal && (
                      <span className="mt-1 flex">
                        <Tag {...RENEWAL_LOOK[entry.renewal]} />
                      </span>
                    )}
                  </span>
                  <b className={cn("shrink-0 text-xs tabular-nums", left <= 2 ? "text-warn" : "text-ink-2")}>
                    {left <= 1 ? "Today" : `${left} days`}
                  </b>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No plan ends in the next {summary.ending_days} days.</p>
      )}
    </Card>
  );
};

const MixCard = function ({ summary }: { summary: AdminCompanySummary }) {
  const plans = summary.plan_mix;
  const total = plans.reduce((sum, plan) => sum + plan.companies, 0);
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <PieChart className="text-primary" /> Plan mix
          </>
        }
        sub="Companies on an active plan today"
      />
      {total === 0 ? (
        <p className="text-muted-foreground mt-3 text-[13px]">No company is on a plan yet.</p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Donut
            ariaLabel="Active plans by plan"
            size={112}
            stroke={16}
            segments={plans.map((plan, index) => ({
              name: plan.plan_name,
              value: plan.companies,
              color: PLAN_COLOURS[index % PLAN_COLOURS.length],
            }))}
          >
            <b className="text-xl font-extrabold tracking-tight">{formatCount(total)}</b>
            <span className="text-muted-foreground text-[11px]">on a plan</span>
          </Donut>
          <ul className="grid min-w-32 flex-1 gap-2 text-[13px]">
            {plans.map((plan, index) => (
              <li key={`${plan.plan_name}-${plan.daily_unlocks}`} className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-[3px]"
                  style={{ background: PLAN_COLOURS[index % PLAN_COLOURS.length] }}
                />
                <span className="min-w-0 flex-1 truncate font-semibold">{plan.plan_name}</span>
                <b className="tabular-nums">{formatCount(plan.companies)}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};

const TopCard = function ({ summary }: { summary: AdminCompanySummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Trophy className="text-highlight" /> Most unlocks
          </>
        }
        sub={`Last ${summary.recent_days} days`}
      />
      {summary.top_unlockers.length ? (
        <ol className="mt-3 grid">
          {summary.top_unlockers.map((entry, index) => (
            <li key={entry.id}>
              <Link
                href={`/admin/companies/${entry.id}`}
                className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-[10px] px-2 py-2 transition-colors"
              >
                <span className="text-subtle w-3 text-xs font-bold tabular-nums">{index + 1}</span>
                <InitialsAvatar name={entry.name} size="xs" />
                <span className="flex min-w-0 flex-1 items-center gap-1 text-[13px] font-semibold">
                  <span className="truncate">{entry.name}</span>
                  {entry.verified && <BadgeCheck className="text-primary size-3.5 shrink-0" aria-label="Verified" />}
                </span>
                <b className="text-[13px] tabular-nums">{entry.unlocks}</b>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No unlocks in the last {summary.recent_days} days.</p>
      )}
    </Card>
  );
};

const WeeklyCard = function ({ summary }: { summary: AdminCompanySummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="New and paying" sub="Companies created, and first payments confirmed, each week" />
      <div className="mt-4">
        <StackedBars
          height={140}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "Joined", color: "var(--chart-3)", values: summary.weekly.map((week) => week.joined) },
            { name: "First paid", color: "var(--chart-1)", values: summary.weekly.map((week) => week.first_paid) },
          ]}
          ariaLabel="Companies created and companies paying for the first time each week, last 12 weeks"
        />
      </div>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AdminCompanySummary }) {
  const { counts } = summary;
  const firstPaid = summary.weekly.reduce((sum, week) => sum + week.first_paid, 0);
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="On a plan"
        icon={CreditCard}
        value={counts.on_plan}
        footer={`of ${formatCount(counts.total)} · ${counts.ending} ending in ${summary.ending_days} days`}
      />
      <StatCard
        label={`Paid, ${summary.recent_days} days`}
        icon={Wallet}
        tone="info"
        display={formatNairaFull(summary.paid_30d)}
        footer="Confirmed transfers, less refunds"
      />
      <StatCard
        label="New, 12 weeks"
        icon={Building2}
        tone="violet"
        value={summary.weekly.reduce((sum, week) => sum + week.joined, 0)}
        spark={summary.weekly.map((week) => week.joined)}
        footer={`${firstPaid} paid for the first time`}
      />
      <StatCard
        label="Lapsed"
        icon={Hourglass}
        tone="amber"
        value={counts.lapsed}
        footer={`Paid before, no plan now · ${counts.never_paid} never paid`}
      />
    </Stagger>
  );
};

export const CompaniesList = function () {
  const [show, setShow] = useState<AdminCompanyShow>("all");
  const [sort, setSort] = useState<AdminCompanySort>("newest");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", sort, show });
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminCompanyItem>>({
    url: `${API_ENDPOINTS.admin.companies}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<AdminCompanySummary>>({
    url: API_ENDPOINTS.admin.companiesSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const counts = summary?.counts;
  const endingDays = summary?.ending_days ?? 7;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Companies"
        description="Every client company, its plan, its team and how it uses the pool. Suspend one from its page."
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
            <SearchBox value={typed} onChange={setTyped} placeholder="Name, domain or member email" />
            <AppTabs<AdminCompanySort>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={SORTS}
              value={sort}
              onValueChange={(value) => {
                setSort(value);
                setPage(1);
              }}
            />
          </div>
          <FilterChips<AdminCompanyShow>
            options={[
              { value: "all", label: "All", count: counts?.total },
              { value: "on_plan", label: "On a plan", count: counts?.on_plan },
              { value: "ending", label: "Ending soon", count: counts?.ending },
              { value: "no_plan", label: "No plan", count: counts?.no_plan },
              { value: "lapsed", label: "Lapsed", count: counts?.lapsed },
              { value: "never_paid", label: "Never paid", count: counts?.never_paid },
              { value: "unverified", label: "Unverified", count: counts?.unverified },
              { value: "suspended", label: "Suspended", count: counts?.suspended },
            ]}
            value={show}
            onChange={(value) => {
              setShow(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState icon={Building2} title="No companies match" description="Try another filter or search." />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Company</span>
                  <span>Plan</span>
                  <span>Seats</span>
                  <span>Unlocks</span>
                  <span>Last active</span>
                </div>
                <Stagger key={`${show}-${sort}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((company) => (
                    <StaggerItem key={company.id}>
                      <CompanyRow company={company} endingDays={endingDays} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </ListCard>
              <p className="text-subtle -mt-2 text-[11.5px]">Unlocks: last 30 days / all time.</p>
              <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
            </>
          )}
        </div>

        <div className={COLUMN}>
          {summary ? (
            <>
              <EndingCard summary={summary} />
              <MixCard summary={summary} />
              <TopCard summary={summary} />
              <WeeklyCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
