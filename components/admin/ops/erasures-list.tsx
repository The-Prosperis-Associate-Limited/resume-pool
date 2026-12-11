"use client";

import { Building2, CarFront, Check, ShieldCheck, ShieldUser, Trash2, UserRound, UserX, X } from "lucide-react";
import { useState } from "react";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge, type BadgeStyle } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate, formatDateTime } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AccountErasureItem, ErasureShow, ErasureSummary } from "@/types/admin-ops";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, FilterChips, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "./list-controls";

type Role = "ALL" | "CANDIDATE" | "CLIENT";

const SOURCE: Record<AccountErasureItem["source"] | "DRIVER", BadgeStyle> = {
  SELF: { label: "By the person", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
  ADMIN: { label: "By an admin", box: "bg-warn-50 text-warn", dot: "bg-current" },
  DRIVER: { label: "Moved to Hire Drivers", box: "bg-violet-50 text-violet", dot: "bg-current" },
};

const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,1.8fr)_6.5rem] md:items-center md:gap-4";

const Who = function ({ erasure }: { erasure: AccountErasureItem }) {
  const candidate = erasure.role === "CANDIDATE";
  const Icon = candidate ? UserRound : Building2;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="bg-page text-muted-foreground grid size-9 shrink-0 place-items-center rounded-full border">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-bold">
          {candidate ? (
            <span className="font-mono">{erasure.public_ref ?? "Never submitted"}</span>
          ) : (
            (erasure.company_name ?? "No company yet")
          )}
        </p>
        <p className="text-muted-foreground text-xs">{candidate ? "Candidate" : "Client"}</p>
      </div>
    </div>
  );
};

const ErasureRow = function ({ erasure }: { erasure: AccountErasureItem }) {
  return (
    <div className={cn("px-4 py-3.5 sm:px-5", ROW_GRID)}>
      <div className="flex items-start justify-between gap-3 md:block">
        <Who erasure={erasure} />
        <p className="text-subtle shrink-0 text-[11.5px] md:hidden">{formatDate(erasure.erased_at, false)}</p>
      </div>
      <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 md:mt-0 md:block">
        <StatusBadge kind="custom" style={SOURCE[erasure.driver ? "DRIVER" : erasure.source]} className="w-fit" />
        {erasure.actor && (
          <p className="text-muted-foreground flex min-w-0 items-center gap-1 text-xs md:mt-1">
            <ShieldCheck className="size-3 shrink-0" />
            <span className="truncate">{erasure.actor.name ?? erasure.actor.email}</span>
          </p>
        )}
      </div>
      <p
        className={cn(
          "mt-2 text-[13px] break-words whitespace-pre-line md:mt-0 md:line-clamp-3",
          erasure.reason ? "text-ink-2" : "text-subtle",
        )}
      >
        {erasure.reason ?? "Deleted from their own settings; no reason is asked."}
      </p>
      <p className="text-muted-foreground hidden text-xs md:block">{formatDateTime(erasure.erased_at)}</p>
    </div>
  );
};

const KeptCard = function () {
  const removed = [
    "Name, email, phone and password",
    "A candidate's profile, CV and photo",
    "A candidate's conversations with companies",
    "Saved searches and sign-in sessions",
  ];
  const kept = [
    "Receipts, plans and payment records",
    "A company's unlocks, with the person removed",
    "This log: the reference, company, reason and admin",
  ];
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <ShieldUser className="text-primary" /> What a deletion does
          </>
        }
        sub="The same for a deletion by the person or by an admin"
      />
      <p className="text-muted-foreground mt-4 mb-2 text-[11px] font-bold tracking-wide uppercase">Deleted for good</p>
      <ul className="grid gap-1.5 text-[13px]">
        {removed.map((line) => (
          <li key={line} className="flex gap-2">
            <X className="text-destructive mt-0.5 size-3.5 shrink-0" /> {line}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-4 mb-2 text-[11px] font-bold tracking-wide uppercase">
        Kept, without them
      </p>
      <ul className="grid gap-1.5 text-[13px]">
        {kept.map((line) => (
          <li key={line} className="flex gap-2">
            <Check className="text-success mt-0.5 size-3.5 shrink-0" /> {line}
          </li>
        ))}
      </ul>
    </Card>
  );
};

const WeeklyCard = function ({ summary }: { summary: ErasureSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Deletions per week" sub="Last 12 weeks" />
      <div className="mt-4">
        <StackedBars
          height={140}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "Candidates", color: "var(--chart-1)", values: summary.weekly.map((week) => week.candidates) },
            { name: "Clients", color: "var(--chart-3)", values: summary.weekly.map((week) => week.clients) },
          ]}
          ariaLabel="Candidate and client accounts deleted each week, last 12 weeks"
        />
      </div>
    </Card>
  );
};

const ActorsCard = function ({ summary }: { summary: ErasureSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <ShieldCheck className="text-primary" /> Carried out by
          </>
        }
        sub={`Admin deletions, last ${summary.actor_days} days`}
      />
      {summary.actors.length ? (
        <ul className="mt-3 grid gap-1">
          {summary.actors.map((actor) => (
            <li key={actor.id} className="flex items-center gap-2.5 py-1.5">
              <InitialsAvatar name={actor.name ?? actor.email} size="xs" round />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{actor.name ?? actor.email}</span>
                {actor.name && (
                  <span className="text-muted-foreground block truncate text-[11.5px]">{actor.email}</span>
                )}
              </span>
              <b className="text-[13px] tabular-nums">{actor.count}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">
          No admin deletions in the last {summary.actor_days} days.
        </p>
      )}
    </Card>
  );
};

const Stats = function ({ summary }: { summary: ErasureSummary }) {
  const { counts } = summary;
  const share = (count: number) => (counts.total ? `${Math.round((count / counts.total) * 100)}% of all` : "None yet");
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label={`Deleted, ${summary.recent_days} days`}
        icon={Trash2}
        value={counts.recent}
        spark={summary.weekly.map((week) => week.candidates + week.clients)}
        footer={`${formatCount(counts.total)} in all`}
      />
      <StatCard label="By the person" icon={UserX} tone="info" value={counts.self} footer={share(counts.self)} />
      <StatCard
        label="By an admin"
        icon={ShieldCheck}
        tone="amber"
        value={counts.admin}
        footer="Requests that reached support"
      />
      <StatCard
        label="Moved to Hire Drivers"
        icon={CarFront}
        tone="violet"
        value={counts.drivers}
        footer="Driver profiles sent on"
      />
    </Stagger>
  );
};

export const ErasuresList = function () {
  const [role, setRole] = useState<Role>("ALL");
  const [show, setShow] = useState<ErasureShow>("all");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", show });
  if (role !== "ALL") params.set("role", role);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AccountErasureItem>>({
    url: `${API_ENDPOINTS.admin.erasures}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<ErasureSummary>>({
    url: API_ENDPOINTS.admin.erasuresSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const counts = summary?.counts;
  const filtered = role !== "ALL" || show !== "all" || !!search;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Deleted accounts"
        description="Every account deletion, by the person or by an admin. Names and contact details are gone; only the reference, company and reason are kept, as proof the deletion happened."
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
            <SearchBox value={typed} onChange={setTyped} placeholder="Reference, company or reason" />
            <AppTabs<Role>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={[
                { value: "ALL", label: "Everyone", count: counts?.total },
                { value: "CANDIDATE", label: "Candidates", count: counts?.candidates },
                { value: "CLIENT", label: "Clients", count: counts?.clients },
              ]}
              value={role}
              onValueChange={(value) => {
                setRole(value);
                setPage(1);
              }}
            />
          </div>
          <FilterChips<ErasureShow>
            options={[
              { value: "all", label: "Any way" },
              { value: "self", label: "By the person", count: counts?.self },
              { value: "admin", label: "By an admin", count: counts?.admin },
              { value: "drivers", label: "Drivers moved", count: counts?.drivers },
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
            <EmptyState
              icon={Trash2}
              title={filtered ? "No deletions match" : "No accounts deleted"}
              description={filtered ? "Try another filter or search." : "Deletions appear here as they happen."}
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
                  <span>Account</span>
                  <span>Deleted by</span>
                  <span>Reason</span>
                  <span>When</span>
                </div>
                <Stagger key={`${role}-${show}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((erasure) => (
                    <StaggerItem key={erasure.id}>
                      <ErasureRow erasure={erasure} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </ListCard>
              <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
            </>
          )}
        </div>

        <div className={COLUMN}>
          <KeptCard />
          {summary ? (
            <>
              <WeeklyCard summary={summary} />
              <ActorsCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
