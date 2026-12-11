"use client";

import { Clock, FileClock, MapPin, Radio, UserPlus, UserSearch, UserX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatRelative } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminCandidateItem, AdminCandidateSort, AdminCandidateSummary } from "@/types/admin-ops";
import type { CandidateProfileStatus } from "@/types/auth";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, FilterChips, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "./list-controls";

const STATUSES: { value: CandidateProfileStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "LIVE", label: "Live" },
  { value: "PENDING", label: "In review" },
  { value: "REJECTED", label: "Needs changes" },
  { value: "PAUSED", label: "Paused" },
  { value: "HIRED", label: "Hired" },
  { value: "REMOVED", label: "Removed" },
  { value: "UNSUBMITTED", label: "Not submitted" },
];

const SORTS: { value: AdminCandidateSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "active", label: "Recently active" },
  { value: "unlocks", label: "Most unlocked" },
];

const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,2.2fr)_6.5rem_minmax(0,1fr)_4.5rem_4.5rem_5.5rem] md:items-center md:gap-4";

const Signals = function ({ candidate }: { candidate: AdminCandidateItem }) {
  if (!candidate.open_reports && !candidate.still_looking_asked && candidate.account_status === "ACTIVE") return null;
  return (
    <span className="flex flex-wrap gap-1">
      {candidate.open_reports > 0 && (
        <span className="text-rose rounded-full bg-rose-50 px-1.75 py-px text-[10.5px] font-bold">
          {candidate.open_reports} open report{candidate.open_reports === 1 ? "" : "s"}
        </span>
      )}
      {candidate.still_looking_asked && (
        <span className="bg-warn-50 text-warn rounded-full px-1.75 py-px text-[10.5px] font-bold">
          Asked if still looking
        </span>
      )}
      {candidate.account_status !== "ACTIVE" && (
        <span className="bg-danger-50 text-destructive rounded-full px-1.75 py-px text-[10.5px] font-bold">
          Account {candidate.account_status.toLowerCase()}
        </span>
      )}
    </span>
  );
};

const CandidateRow = function ({ candidate }: { candidate: AdminCandidateItem }) {
  return (
    <Link
      href={`/admin/candidates/${candidate.public_ref}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <InitialsAvatar name={candidate.name ?? candidate.email} src={candidate.photo_url} size="md" round />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-[13.5px] font-bold">{candidate.name ?? candidate.email}</span>
            <span className="text-subtle shrink-0 font-mono text-[11px]">{candidate.public_ref}</span>
          </p>
          <p className="text-muted-foreground truncate text-xs">{candidate.headline ?? candidate.email}</p>
          <div className="mt-1 empty:hidden">
            <Signals candidate={candidate} />
          </div>
        </div>
        <span className="md:hidden">
          <StatusBadge status={candidate.status} />
        </span>
      </div>
      <span className="hidden md:block">
        <StatusBadge status={candidate.status} />
      </span>
      <p className="text-muted-foreground mt-2 flex items-center gap-1 truncate text-xs md:mt-0 md:text-[13px]">
        <MapPin className="size-3.5 shrink-0 md:hidden" />
        <span className="truncate">{candidate.location ?? "–"}</span>
      </p>
      <p className="text-ink-2 mt-1 text-xs tabular-nums md:mt-0 md:text-[13px]">
        <b>{formatCount(candidate.unlocks)}</b>
        <span className="text-muted-foreground md:hidden">
          {candidate.unlocks === 1 ? " unlock · " : " unlocks · "}
        </span>
        <span className="md:hidden">
          <b>{formatCount(candidate.views_30d)}</b>
          <span className="text-muted-foreground">
            {" "}
            views in 30 days · active {formatRelative(candidate.last_active_at)}
          </span>
        </span>
      </p>
      <p className="text-ink-2 hidden text-[13px] tabular-nums md:block">{formatCount(candidate.views_30d)}</p>
      <p className="text-muted-foreground hidden text-[13px] md:block">{formatRelative(candidate.last_active_at)}</p>
    </Link>
  );
};

const FreshnessCard = function ({ summary }: { summary: AdminCandidateSummary }) {
  const { freshness } = summary;
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Clock className="text-primary" /> Pool freshness
          </>
        }
        sub={`Live CVs idle ${freshness.idle_days} days are asked if they're still looking`}
      />
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-page rounded-[14px] border p-3">
          <dt className="text-muted-foreground text-[11.5px] font-semibold">Waiting on an answer</dt>
          <dd className="mt-1 text-[22px] leading-none font-extrabold tabular-nums">{freshness.awaiting_answer}</dd>
          <dd className="text-subtle mt-1 text-[11px]">Paused after {freshness.answer_days} days</dd>
        </div>
        <div className="bg-page rounded-[14px] border p-3">
          <dt className="text-muted-foreground text-[11.5px] font-semibold">Due a check</dt>
          <dd className="mt-1 text-[22px] leading-none font-extrabold tabular-nums">{freshness.idle_due}</dd>
          <dd className="text-subtle mt-1 text-[11px]">Idle {freshness.idle_days}+ days</dd>
        </div>
      </dl>
      {summary.counts.HIRED > 0 && (
        <p className="text-muted-foreground mt-3 text-[12.5px]">
          <b className="text-ink-2">{summary.hired_through_cvplace}</b> of {summary.counts.HIRED} hired candidates say
          the job came through CVplace.
        </p>
      )}
    </Card>
  );
};

const StatesCard = function ({ summary }: { summary: AdminCandidateSummary }) {
  const max = Math.max(1, ...summary.live_by_state.map((entry) => entry.count));
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <MapPin className="text-primary" /> Live CVs by state
          </>
        }
      />
      {summary.live_by_state.length ? (
        <ul className="mt-4 grid gap-3">
          {summary.live_by_state.map((entry, index) => (
            <li key={entry.state ?? "none"}>
              <p className="mb-1.5 flex justify-between gap-3 text-[13px]">
                <span className="truncate font-semibold">{entry.state ?? "Not given"}</span>
                <b className="tabular-nums">{entry.count}</b>
              </p>
              <Meter value={(entry.count / max) * 100} delay={index * 0.05} label={`${entry.state}: ${entry.count}`} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No live CVs yet.</p>
      )}
    </Card>
  );
};

const GrowthCard = function ({ summary }: { summary: AdminCandidateSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Joining and going live" sub="Last 12 weeks" />
      <div className="text-muted-foreground mt-2 flex gap-3 text-[11.5px] font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--chart-3)" /> Joined
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--chart-1)" /> First live
        </span>
      </div>
      <div className="mt-3">
        <StackedBars
          height={150}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "Joined", color: "var(--chart-3)", values: summary.weekly.map((week) => week.joined) },
            { name: "First live", color: "var(--chart-1)", values: summary.weekly.map((week) => week.went_live) },
          ]}
          ariaLabel="Candidates joining and going live for the first time each week"
        />
      </div>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AdminCandidateSummary }) {
  const joined = summary.weekly.reduce((sum, week) => sum + week.joined, 0);
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Live in the pool"
        icon={Radio}
        value={summary.counts.LIVE}
        spark={summary.weekly.map((week) => week.went_live)}
        footer="First live per week, 12 weeks"
      />
      <StatCard
        label="Waiting for review"
        icon={FileClock}
        tone="amber"
        value={summary.counts.PENDING}
        footer={
          <Link href="/admin/reviews" className="text-primary font-semibold hover:underline">
            Open CV review
          </Link>
        }
      />
      <StatCard
        label="Needs changes"
        icon={UserX}
        tone="rose"
        value={summary.counts.REJECTED}
        footer={`${summary.counts.UNSUBMITTED} never submitted`}
      />
      <StatCard
        label="Joined, 12 weeks"
        icon={UserPlus}
        tone="info"
        value={joined}
        spark={summary.weekly.map((week) => week.joined)}
        footer={`${summary.counts.PAUSED} paused · ${summary.counts.HIRED} hired`}
      />
    </Stagger>
  );
};

export const CandidatesList = function () {
  const [status, setStatus] = useState<CandidateProfileStatus | "ALL">("ALL");
  const [sort, setSort] = useState<AdminCandidateSort>("newest");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", sort });
  if (status !== "ALL") params.set("status", status);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminCandidateItem>>({
    url: `${API_ENDPOINTS.admin.candidates}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<AdminCandidateSummary>>({
    url: API_ENDPOINTS.admin.candidatesSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const total = summary ? Object.values(summary.counts).reduce((sum, count) => sum + count, 0) : undefined;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader title="Candidates" description="Everyone who has listed, or started listing, a CV." />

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
            <SearchBox value={typed} onChange={setTyped} placeholder="Name, email or RP reference" />
            <AppTabs<AdminCandidateSort>
              tabs={SORTS}
              value={sort}
              onValueChange={(value) => {
                setSort(value);
                setPage(1);
              }}
            />
          </div>
          <FilterChips
            options={STATUSES.map((entry) => ({
              ...entry,
              count: entry.value === "ALL" ? total : summary?.counts[entry.value],
            }))}
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState icon={UserSearch} title="No candidates match" description="Try another filter or search." />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Candidate</span>
                  <span>Status</span>
                  <span>Location</span>
                  <span>Unlocks</span>
                  <span>Views 30d</span>
                  <span>Active</span>
                </div>
                <Stagger key={`${status}-${sort}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((candidate) => (
                    <StaggerItem key={candidate.public_ref}>
                      <CandidateRow candidate={candidate} />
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
              <FreshnessCard summary={summary} />
              <StatesCard summary={summary} />
              <GrowthCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
