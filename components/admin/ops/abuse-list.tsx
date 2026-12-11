"use client";

import {
  Ban,
  Building2,
  Download,
  Gauge,
  type LucideIcon,
  LockOpen,
  MessagesSquare,
  Repeat,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, FLAG_STATUS, formatRelative } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AbuseFlag, AbuseFlagStatus, AbuseRule, AbuseSummary } from "@/types/admin-ops";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import {
  COLUMN,
  DETAIL_GRID,
  FilterChips,
  ListCard,
  PageHeader,
  SearchBox,
  TEXTAREA,
  useDebouncedSearch,
} from "./list-controls";

const STATUS_TABS: { value: AbuseFlagStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "ACTIONED", label: "Dealt with" },
  { value: "DISMISSED", label: "Dismissed" },
];

export const RULE_LOOK: Record<AbuseRule, { icon: LucideIcon; tile: string; color: string; short: string }> = {
  UNLOCK_BURST: { icon: LockOpen, tile: "bg-info-50 text-info", color: "var(--chart-3)", short: "Unlocks" },
  DOWNLOAD_BURST: { icon: Download, tile: "bg-violet-50 text-violet", color: "var(--chart-4)", short: "Downloads" },
  MESSAGE_BURST: { icon: MessagesSquare, tile: "bg-rose-50 text-rose", color: "var(--chart-5)", short: "Messages" },
  ALLOWANCE_STREAK: {
    icon: Gauge,
    tile: "bg-highlight-50 text-warn",
    color: "var(--chart-2)",
    short: "Full allowance",
  },
};

const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_minmax(0,1.1fr)_5.5rem_auto] md:items-center md:gap-4";

const RuleTile = function ({ rule, className }: { rule: AbuseRule; className?: string }) {
  const look = RULE_LOOK[rule];
  const Icon = look.icon;
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-[11px]", look.tile, className)}>
      <Icon className="size-4" />
    </span>
  );
};

const times = (flag: AbuseFlag) => (flag.threshold ? flag.observed / flag.threshold : 1);

const Observed = function ({ flag }: { flag: AbuseFlag }) {
  const multiple = times(flag);
  return (
    <div className="min-w-0">
      <p className="flex items-baseline gap-1.5 text-[13px]">
        <b className="tabular-nums">{flag.observed}</b>
        <span className="text-muted-foreground text-xs">limit {flag.threshold}</span>
        {multiple >= 1.5 && (
          <span className="bg-danger-50 text-destructive rounded-full px-1.5 text-[10.5px] font-bold tabular-nums">
            {multiple.toFixed(1)}×
          </span>
        )}
      </p>
      <div className="relative mt-1.5">
        <Meter
          value={Math.min(100, multiple * 50)}
          className="h-1.5"
          fillClassName={multiple >= 1.5 ? "bg-destructive" : "bg-warn"}
          label={`${flag.observed} against a limit of ${flag.threshold}`}
        />
        <span aria-hidden className="bg-ink-2 absolute -top-0.5 left-1/2 h-2.5 w-0.5 rounded-full" />
      </div>
    </div>
  );
};

export const FlagRow = function ({ flag }: { flag: AbuseFlag }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
      <RuleTile rule={flag.rule} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold">{flag.label}</p>
        <p className="text-muted-foreground truncate text-xs">
          {flag.observed} against {flag.threshold} on {formatDate(flag.day, false)}
          {flag.review_note ? ` · ${flag.review_note}` : ""}
        </p>
      </div>
      <StatusBadge kind="custom" style={FLAG_STATUS[flag.status]} />
    </div>
  );
};

const ListRow = function ({ flag, onReview }: { flag: AbuseFlag; onReview?: (flag: AbuseFlag) => void }) {
  const repeat = (flag.company_flags ?? 1) > 1;
  const review = onReview && flag.status === "OPEN" && (
    <Button size="sm" variant="outline" onClick={() => onReview(flag)}>
      Review
    </Button>
  );

  return (
    <div className={cn("hover:bg-page/70 px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}>
      <div className="flex min-w-0 items-center gap-3">
        <InitialsAvatar name={flag.company.name} size="sm" />
        <div className="min-w-0 flex-1">
          <Link
            href={`/admin/companies/${flag.company.id}`}
            className="hover:text-primary block truncate text-[13.5px] font-bold"
          >
            {flag.company.name}
          </Link>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            {flag.company.suspended_at ? (
              <span className="text-destructive font-semibold">Suspended</span>
            ) : (
              <span className="truncate">{flag.company.verified_domain ?? "No verified domain"}</span>
            )}
            {repeat && (
              <span className="bg-warn-50 text-warn shrink-0 rounded-full px-1.75 py-px text-[10.5px] font-bold">
                {flag.company_flags} flags
              </span>
            )}
          </p>
        </div>
        <span className="md:hidden">
          <StatusBadge kind="custom" style={FLAG_STATUS[flag.status]} />
        </span>
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-2.5 md:mt-0">
        <RuleTile rule={flag.rule} className="size-8 rounded-[10px]" />
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">{flag.label}</p>
          <p className="text-muted-foreground truncate text-xs">{flag.description}</p>
        </div>
      </div>
      <div className="mt-3 md:mt-0">
        <Observed flag={flag} />
      </div>
      <p className="text-muted-foreground mt-2 text-xs md:mt-0 md:text-[13px]" title={formatRelative(flag.created_at)}>
        <span className="md:hidden">Seen </span>
        {formatDate(flag.day, false)}
      </p>
      <div className="mt-3 flex items-center justify-end gap-2 md:mt-0">
        <span className="hidden md:inline-flex">
          <StatusBadge kind="custom" style={FLAG_STATUS[flag.status]} />
        </span>
        {review}
      </div>
    </div>
  );
};

const ReviewDialog = function ({ flag, onClose }: { flag: AbuseFlag | null; onClose: () => void }) {
  const [outcome, setOutcome] = useState<"ACTIONED" | "DISMISSED">("ACTIONED");
  const [note, setNote] = useState("");
  const review = useSubmitData<void>({
    url: flag ? API_ENDPOINTS.admin.reviewFlag(flag.id) : "",
    getBody: () => ({ outcome, ...(note.trim() && { note: note.trim() }) }),
    onSuccessMessage: outcome === "ACTIONED" ? "Flag marked as dealt with" : "Flag dismissed",
    onSuccess: () => {
      setNote("");
      onClose();
    },
  });

  return (
    <AppDialog
      isOpen={!!flag}
      onOpenChange={(open) => !open && onClose()}
      title={flag ? `${flag.company.name}: ${flag.label}` : ""}
      description="Close the flag without suspending. Suspending is done from the company, and closes its open flags too."
      isSubmitting={review.isPending}
      primaryAction={{
        label: outcome === "ACTIONED" ? "Mark dealt with" : "Dismiss flag",
        onClick: () => review.mutate(),
        isLoading: review.isPending,
      }}
    >
      {flag && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <div className="bg-page flex items-center gap-3 rounded-[14px] border p-3.5">
            <RuleTile rule={flag.rule} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">{flag.description}</p>
              <p className="text-muted-foreground text-xs">Seen on {formatDate(flag.day)}</p>
            </div>
            <div className="w-28 shrink-0">
              <Observed flag={flag} />
            </div>
          </div>
          <AppTabs<"ACTIONED" | "DISMISSED">
            fill
            tabs={[
              { value: "ACTIONED", label: "Dealt with" },
              { value: "DISMISSED", label: "Not a problem" },
            ]}
            value={outcome}
            onValueChange={setOutcome}
          />
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder={
              outcome === "ACTIONED" ? "What you did, e.g. called the owner" : "Why it's fine, e.g. a hiring drive"
            }
            aria-label="Note"
            className={TEXTAREA}
          />
          <Notice tone="warning">
            Scraping?{" "}
            <Link href={`/admin/companies/${flag.company.id}`} className="font-semibold underline">
              Open {flag.company.name}
            </Link>{" "}
            to suspend it instead.
          </Notice>
        </div>
      )}
    </AppDialog>
  );
};

const RulesCard = function ({ summary }: { summary: AbuseSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <SlidersHorizontal className="text-primary" /> Rules in force
          </>
        }
        sub="A company is flagged once a day per rule it crosses"
      />
      <ul className="mt-4 grid gap-3.5">
        {summary.rules.map((rule) => (
          <li key={rule.rule} className="flex items-start gap-3">
            <RuleTile rule={rule.rule} className="size-8 rounded-[10px]" />
            <div className="min-w-0 flex-1">
              <p className="flex justify-between gap-2 text-[13px] font-semibold">
                <span className="truncate">{rule.label}</span>
                {rule.open > 0 && (
                  <span className="bg-warn-50 text-warn shrink-0 rounded-full px-1.75 text-[11px] font-bold">
                    {rule.open} open
                  </span>
                )}
              </p>
              <p className="text-muted-foreground text-xs">{rule.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

const RepeatCard = function ({ summary }: { summary: AbuseSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Repeat className="text-primary" /> Flagged more than once
          </>
        }
        sub={`Last ${summary.repeat.days} days`}
      />
      {summary.repeat.companies.length ? (
        <ul className="mt-3 grid">
          {summary.repeat.companies.map((company) => (
            <li key={company.id}>
              <Link
                href={`/admin/companies/${company.id}`}
                className="hover:bg-page -mx-2 flex items-center gap-3 rounded-[12px] px-2 py-2 transition-colors"
              >
                <InitialsAvatar name={company.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{company.name}</p>
                  <p className="text-muted-foreground text-[11.5px]">
                    {company.suspended_at ? "Suspended · " : ""}last {formatRelative(company.last_at)}
                  </p>
                </div>
                <b className="text-[13px] tabular-nums">{company.flags}</b>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No company has been flagged twice.</p>
      )}
    </Card>
  );
};

const WeeklyCard = function ({ summary }: { summary: AbuseSummary }) {
  const rules = summary.rules.map((rule) => rule.rule);
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Flags raised" sub="Last 12 weeks, by rule" />
      <div className="text-muted-foreground mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-semibold">
        {rules.map((rule) => (
          <span key={rule} className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: RULE_LOOK[rule].color }} />
            {RULE_LOOK[rule].short}
          </span>
        ))}
      </div>
      <div className="mt-3">
        <StackedBars
          height={150}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={rules.map((rule) => ({
            name: RULE_LOOK[rule].short,
            color: RULE_LOOK[rule].color,
            values: summary.weekly.map((week) => week[rule]),
          }))}
          ariaLabel="Abuse flags raised each week over the last 12 weeks, by rule"
        />
      </div>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AbuseSummary }) {
  const reviewed = summary.recent.actioned + summary.recent.dismissed;
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Open flags"
        icon={ShieldAlert}
        tone="amber"
        value={summary.counts.OPEN}
        spark={summary.weekly.map((week) => summary.rules.reduce((sum, rule) => sum + week[rule.rule], 0))}
        footer="Flags raised per week, 12 weeks"
      />
      <StatCard
        label={`Companies flagged, ${summary.recent.days} days`}
        icon={Building2}
        tone="info"
        value={summary.recent.companies_flagged}
      />
      <StatCard
        label={`Reviewed, ${summary.recent.days} days`}
        icon={ShieldCheck}
        value={reviewed}
        footer={`${summary.recent.actioned} dealt with · ${summary.recent.dismissed} dismissed`}
      />
      <StatCard
        label="Suspended companies"
        icon={Ban}
        tone="rose"
        value={summary.suspended_companies}
        footer="Can't search, unlock or message"
      />
    </Stagger>
  );
};

export const AbuseList = function () {
  const { user } = useSession();
  const [status, setStatus] = useState<AbuseFlagStatus>("OPEN");
  const [rule, setRule] = useState<AbuseRule | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<AbuseFlag | null>(null);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", status });
  if (rule !== "ALL") params.set("rule", rule);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AbuseFlag>>({
    url: `${API_ENDPOINTS.admin.abuse}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<AbuseSummary>>({
    url: API_ENDPOINTS.admin.abuseSummary,
    staleTime: 15 * 1000,
  });
  const summary = summaryData?.data;
  const allowed = canWrite(user, "abuse");
  const countFor = (forStatus: AbuseFlagStatus, forRule: AbuseRule | "ALL") =>
    summary
      ? forRule === "ALL"
        ? summary.counts[forStatus]
        : summary.rules.find((entry) => entry.rule === forRule)?.by_status[forStatus]
      : undefined;
  const filtered = !!search || rule !== "ALL";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Abuse watch"
        description="Companies unlocking, downloading or messaging at an unusual rate. Open the company to suspend it if it's scraping."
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
            <AppTabs<AbuseFlagStatus>
              tabs={STATUS_TABS.map((tab) => ({ ...tab, count: countFor(tab.value, rule) }))}
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
            <SearchBox value={typed} onChange={setTyped} placeholder="Company name" />
          </div>
          <FilterChips
            options={[
              { value: "ALL" as const, label: "Every rule", count: countFor(status, "ALL") },
              ...(summary?.rules ?? []).map((entry) => ({
                value: entry.rule,
                label: RULE_LOOK[entry.rule].short,
                count: entry.by_status[status],
              })),
            ]}
            value={rule}
            onChange={(value) => {
              setRule(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title={filtered ? "Nothing matches" : status === "OPEN" ? "Nothing unusual" : "Nothing here yet"}
              description={
                filtered
                  ? "Try another rule or search."
                  : status === "OPEN"
                    ? "No company has crossed a threshold. Flags appear here the moment one does."
                    : "Reviewed flags show here."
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
                  <span>Company</span>
                  <span>Rule</span>
                  <span>Seen</span>
                  <span>Day</span>
                  <span className="text-right">Status</span>
                </div>
                <Stagger key={`${status}-${rule}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((flag) => (
                    <StaggerItem key={flag.id}>
                      <ListRow flag={flag} onReview={allowed ? setReviewing : undefined} />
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
              <RulesCard summary={summary} />
              <RepeatCard summary={summary} />
              <WeeklyCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>

      <ReviewDialog flag={reviewing} onClose={() => setReviewing(null)} />
    </div>
  );
};
