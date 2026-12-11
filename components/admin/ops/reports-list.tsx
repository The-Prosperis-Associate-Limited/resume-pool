"use client";

import { CheckCheck, FileWarning, Flag, Hourglass, MessageSquareWarning, PieChart, Timer } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatRelative, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminReport, AdminReportSummary, ReportKind, ReportStatus } from "@/types/admin-ops";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, FilterChips, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "./list-controls";

const STATUS_TABS: { value: ReportStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "VALID", label: "Upheld" },
  { value: "DISMISSED", label: "Dismissed" },
];

const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1.1fr)_5.5rem_6.5rem] md:items-center md:gap-4";

const EMPTY: Record<ReportStatus, { title: string; description: string }> = {
  OPEN: { title: "No open reports", description: "When a client or candidate reports something, it lands here." },
  VALID: { title: "Nothing upheld", description: "Reports your team agreed with show here once decided." },
  DISMISSED: { title: "Nothing dismissed", description: "Reports your team found no problem with show here." },
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const formatHours = (hours: number) => (hours < 1 ? `${Math.max(1, Math.round(hours * 60))}m` : `${hours}h`);

export const formatAge = (iso: string) => {
  const hours = (Date.now() - new Date(iso).getTime()) / 3_600_000;
  if (hours < 1) return "Under 1h";
  if (hours < 48) return `${Math.round(hours)}h`;
  return `${Math.round(hours / 24)} days`;
};

export const ReportSubject = function ({ report }: { report: AdminReport }) {
  return report.kind === "THREAD" ? (
    <>
      {report.candidate?.public_ref ?? "A candidate"} reported <b>{report.company?.name ?? "a company"}</b>
    </>
  ) : (
    <>
      {report.reporter?.company?.name ?? "A company"} reported{" "}
      <b>{report.candidate?.public_ref ?? "a deleted profile"}</b>
    </>
  );
};

export const ReportKindIcon = function ({ kind, className }: { kind: ReportKind; className?: string }) {
  const Icon = kind === "THREAD" ? MessageSquareWarning : FileWarning;
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-[11px]",
        kind === "THREAD" ? "text-violet bg-violet-50" : "text-rose bg-rose-50",
        className,
      )}
    >
      <Icon className="size-4" />
    </span>
  );
};

const subjectOf = (report: AdminReport) =>
  report.kind === "THREAD"
    ? (report.company?.name ?? "Deleted company")
    : (report.candidate?.public_ref ?? "Deleted profile");

const reporterOf = (report: AdminReport) =>
  report.kind === "THREAD"
    ? (report.candidate?.public_ref ?? "Deleted candidate")
    : (report.reporter?.company?.name ?? report.reporter?.name ?? "Deleted account");

const ReportRow = function ({ report }: { report: AdminReport }) {
  const repeat = (report.subject_reports ?? 1) > 1;

  return (
    <Link
      href={`/admin/reports/${report.id}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <ReportKindIcon kind={report.kind} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-bold">{subjectOf(report)}</p>
          <p className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs">
            <span className="truncate">
              {report.kind === "THREAD" ? "Conversation" : (report.candidate?.headline ?? "CV")}
            </span>
            {repeat && (
              <span className="bg-warn-50 text-warn shrink-0 rounded-full px-1.75 py-px text-[10.5px] font-bold">
                {report.subject_reports} reports
              </span>
            )}
          </p>
        </div>
        <span className="md:hidden">
          <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
        </span>
      </div>
      <div className="mt-2 min-w-0 md:mt-0">
        <p className="truncate text-[13px] font-semibold">{report.reason_label}</p>
        {report.details && <p className="text-muted-foreground truncate text-xs">{report.details}</p>}
      </div>
      <p className="text-muted-foreground mt-1 truncate text-xs md:mt-0 md:text-[13px]">
        <span className="md:hidden">By </span>
        {reporterOf(report)}
        <span className="md:hidden"> · {formatRelative(report.created_at)}</span>
      </p>
      <p className="text-muted-foreground hidden text-[13px] md:block" title={formatDate(report.created_at)}>
        {formatRelative(report.created_at)}
      </p>
      <span className="hidden justify-self-end md:block">
        <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
      </span>
    </Link>
  );
};

const ReasonsCard = function ({ summary }: { summary: AdminReportSummary }) {
  const max = Math.max(1, ...summary.open_by_reason.map((entry) => entry.count));

  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <PieChart className="text-primary" /> Open by reason
          </>
        }
        sub="What the open queue is about"
      />
      {summary.open_by_reason.length ? (
        <ul className="mt-4 grid gap-3">
          {summary.open_by_reason.map((entry, index) => (
            <li key={entry.reason}>
              <p className="mb-1.5 flex justify-between gap-3 text-[13px]">
                <span className="truncate font-semibold">{entry.label}</span>
                <b className="tabular-nums">{entry.count}</b>
              </p>
              <Meter value={(entry.count / max) * 100} delay={index * 0.05} label={`${entry.label}: ${entry.count}`} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">Nothing open right now.</p>
      )}
    </Card>
  );
};

const FiledCard = function ({ summary }: { summary: AdminReportSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Reports filed" sub="Last 12 weeks" />
      <div className="text-muted-foreground mt-2 flex gap-3 text-[11.5px] font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--chart-5)" /> CVs
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--chart-4)" /> Conversations
        </span>
      </div>
      <div className="mt-3">
        <StackedBars
          height={150}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "CVs", color: "var(--chart-5)", values: summary.weekly.map((week) => week.cv) },
            { name: "Conversations", color: "var(--chart-4)", values: summary.weekly.map((week) => week.thread) },
          ]}
          ariaLabel="Reports filed each week over the last 12 weeks"
        />
      </div>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AdminReportSummary }) {
  const open = summary.counts.CV.OPEN + summary.counts.THREAD.OPEN;
  const decided = summary.decided.upheld + summary.decided.dismissed;

  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Open now"
        icon={Flag}
        tone="rose"
        value={open}
        footer={`${plural(summary.counts.CV.OPEN, "CV")} · ${plural(summary.counts.THREAD.OPEN, "conversation")}`}
        spark={summary.weekly.map((week) => week.cv + week.thread)}
      />
      <StatCard
        label="Oldest open"
        icon={Hourglass}
        tone="amber"
        display={summary.oldest_open_at ? formatAge(summary.oldest_open_at) : "–"}
        footer={summary.oldest_open_at ? `Filed ${formatDate(summary.oldest_open_at)}` : "Queue is clear"}
      />
      <StatCard
        label={`Decided, ${summary.decided.days} days`}
        icon={CheckCheck}
        value={decided}
        footer={`${summary.decided.upheld} upheld · ${summary.decided.dismissed} dismissed`}
      />
      <StatCard
        label="Median time to decide"
        icon={Timer}
        tone="info"
        display={summary.decided.median_hours === null ? "–" : formatHours(summary.decided.median_hours)}
        footer={`From filed to decided, last ${summary.decided.days} days`}
      />
    </Stagger>
  );
};

export const ReportsList = function () {
  const [status, setStatus] = useState<ReportStatus>("OPEN");
  const [kind, setKind] = useState<ReportKind | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", status });
  if (kind !== "ALL") params.set("kind", kind);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminReport>>({
    url: `${API_ENDPOINTS.admin.reports}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<AdminReportSummary>>({
    url: API_ENDPOINTS.admin.reportsSummary,
    staleTime: 15 * 1000,
  });
  const summary = summaryData?.data;
  const countFor = (forStatus: ReportStatus, forKind: ReportKind | "ALL") =>
    summary
      ? forKind === "ALL"
        ? summary.counts.CV[forStatus] + summary.counts.THREAD[forStatus]
        : summary.counts[forKind][forStatus]
      : undefined;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Reports"
        description="CVs clients say don't match the person, and conversations candidates flagged. Oldest open first."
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
            <AppTabs<ReportStatus>
              tabs={STATUS_TABS.map((tab) => ({ ...tab, count: countFor(tab.value, kind) }))}
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
            <SearchBox value={typed} onChange={setTyped} placeholder="RP reference, company or email" />
          </div>
          <FilterChips
            options={[
              { value: "ALL" as const, label: "All reports", count: countFor(status, "ALL") },
              { value: "CV" as const, label: "CVs", count: countFor(status, "CV") },
              { value: "THREAD" as const, label: "Conversations", count: countFor(status, "THREAD") },
            ]}
            value={kind}
            onChange={(value) => {
              setKind(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState
              icon={Flag}
              title={search || kind !== "ALL" ? "Nothing matches" : EMPTY[status].title}
              description={search || kind !== "ALL" ? "Try another filter or search." : EMPTY[status].description}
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
                  <span>Subject</span>
                  <span>Reason</span>
                  <span>Reported by</span>
                  <span>Filed</span>
                  <span className="text-right">Status</span>
                </div>
                <Stagger key={`${status}-${kind}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((report) => (
                    <StaggerItem key={report.id}>
                      <ReportRow report={report} />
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
              <ReasonsCard summary={summary} />
              <FiledCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
