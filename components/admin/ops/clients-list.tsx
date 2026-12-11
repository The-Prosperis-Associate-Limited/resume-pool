"use client";

import { Activity, Building2, KeyRound, MailWarning, Trophy, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Meter } from "@/components/charts/meter";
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
import { ACCOUNT_STATUS, formatRelative } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminClientItem, AdminClientShow, AdminClientSort, AdminClientSummary } from "@/types/admin-ops";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, FilterChips, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "./list-controls";

type Role = "ALL" | "OWNER" | "MEMBER";

const SORTS: { value: AdminClientSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "last_in", label: "Last signed in" },
  { value: "unlocks", label: "Most unlocks" },
];

const ROW_GRID = "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_5rem_5rem_5.5rem] md:items-center md:gap-4";

const Flags = function ({ client }: { client: AdminClientItem }) {
  const flags = [
    !client.email_verified && { label: "Email not verified", tone: "bg-warn-50 text-warn" },
    !client.company && { label: "No company yet", tone: "bg-line-2 text-muted-foreground" },
    client.company?.suspended_at && { label: "Company suspended", tone: "bg-danger-50 text-destructive" },
    client.account_status !== "ACTIVE" && {
      label: ACCOUNT_STATUS[client.account_status].label,
      tone: "bg-danger-50 text-destructive",
    },
  ].filter((flag): flag is { label: string; tone: string } => !!flag);
  if (!flags.length) return null;
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {flags.map((flag) => (
        <span key={flag.label} className={cn("rounded-full px-1.75 py-px text-[10.5px] font-bold", flag.tone)}>
          {flag.label}
        </span>
      ))}
    </span>
  );
};

const ClientRow = function ({ client }: { client: AdminClientItem }) {
  return (
    <Link
      href={`/admin/clients/${client.id}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <InitialsAvatar name={client.name ?? client.email} size="md" round />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-[13.5px] font-bold">{client.name ?? client.email}</span>
            <span className="text-subtle shrink-0 text-[11px] font-semibold">
              {client.company_role === "OWNER" ? "Owner" : "Member"}
            </span>
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {client.email}
            {client.sign_in === "GOOGLE" ? " · Google" : ""}
          </p>
          <Flags client={client} />
        </div>
      </div>
      <div className={cn("mt-2 min-w-0 items-center gap-2 md:mt-0 md:flex", client.company ? "flex" : "hidden")}>
        {client.company ? (
          <>
            <Building2 className="text-subtle size-3.5 shrink-0" />
            <span className="truncate text-[13px] font-semibold">{client.company.name}</span>
            <span
              className={cn(
                "shrink-0 rounded-full px-1.75 py-px text-[10.5px] font-bold",
                client.company.plan ? "bg-brand-50 text-primary" : "bg-line-2 text-muted-foreground",
              )}
            >
              {client.company.plan?.name ?? "No plan"}
            </span>
          </>
        ) : (
          <span className="text-subtle text-[13px]">–</span>
        )}
      </div>
      <p className="text-ink-2 mt-1 text-xs tabular-nums md:mt-0 md:text-[13px]">
        <b>{formatCount(client.unlocks_30d)}</b>
        <span className="text-muted-foreground md:hidden">
          {" "}
          {client.unlocks_30d === 1 ? "unlock" : "unlocks"} in 30 days · {formatCount(client.unlocks)} in all · last in{" "}
          {formatRelative(client.last_login)}
        </span>
      </p>
      <p className="text-ink-2 hidden text-[13px] tabular-nums md:block">{formatCount(client.unlocks)}</p>
      <p className="text-muted-foreground hidden text-[13px] md:block">{formatRelative(client.last_login)}</p>
    </Link>
  );
};

const MixCard = function ({ summary }: { summary: AdminClientSummary }) {
  const { counts } = summary;
  const total = Math.max(1, counts.total);
  const rows: [string, number][] = [
    ["Owners", counts.owners],
    ["Team members", counts.members],
    ["Signed up with Google", counts.google],
    ["Still to add a company", counts.no_company],
  ];
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <KeyRound className="text-primary" /> Accounts
          </>
        }
        sub={`${formatCount(counts.total)} client accounts in all`}
      />
      <ul className="mt-4 grid gap-3">
        {rows.map(([label, count], index) => (
          <li key={label}>
            <p className="mb-1.5 flex justify-between gap-3 text-[13px]">
              <span className="font-semibold">{label}</span>
              <span className="text-muted-foreground tabular-nums">
                <b className="text-ink">{formatCount(count)}</b> · {Math.round((count / total) * 100)}%
              </span>
            </p>
            <Meter value={(count / total) * 100} delay={index * 0.05} label={`${label}: ${count}`} />
          </li>
        ))}
      </ul>
    </Card>
  );
};

const TopCard = function ({ summary }: { summary: AdminClientSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Trophy className="text-highlight" /> Most unlocks
          </>
        }
        sub={`Last ${summary.active_days} days`}
      />
      {summary.top_unlockers.length ? (
        <ol className="mt-3 grid">
          {summary.top_unlockers.map((entry, index) => (
            <li key={entry.id}>
              <Link
                href={`/admin/clients/${entry.id}`}
                className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-[10px] px-2 py-2 transition-colors"
              >
                <span className="text-subtle w-3 text-xs font-bold tabular-nums">{index + 1}</span>
                <InitialsAvatar name={entry.name ?? entry.email} size="xs" round />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold">{entry.name ?? entry.email}</span>
                  <span className="text-muted-foreground block truncate text-[11.5px]">
                    {entry.company?.name ?? "No company"}
                  </span>
                </span>
                <b className="text-[13px] tabular-nums">{entry.unlocks}</b>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No unlocks in the last {summary.active_days} days.</p>
      )}
    </Card>
  );
};

const JoinedCard = function ({ summary }: { summary: AdminClientSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Client sign-ups" sub="Accounts created each week, last 12 weeks" />
      <div className="mt-4">
        <StackedBars
          height={140}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[{ name: "Joined", color: "var(--chart-1)", values: summary.weekly.map((week) => week.joined) }]}
          ariaLabel="Client accounts created each week"
        />
      </div>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AdminClientSummary }) {
  const { counts } = summary;
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Client accounts"
        icon={Users}
        value={counts.total}
        footer={`${counts.owners} owners · ${counts.members} members`}
      />
      <StatCard
        label={`Active, ${summary.active_days} days`}
        icon={Activity}
        value={counts.active}
        footer={`${counts.active_week} signed in this week`}
      />
      <StatCard
        label="Joined, 12 weeks"
        icon={UserPlus}
        tone="info"
        value={summary.weekly.reduce((sum, week) => sum + week.joined, 0)}
        spark={summary.weekly.map((week) => week.joined)}
        footer="Accounts created per week"
      />
      <StatCard
        label="Email not verified"
        icon={MailWarning}
        tone="amber"
        value={counts.unverified}
        footer={`${counts.suspended} suspended or deactivated`}
      />
    </Stagger>
  );
};

export const ClientsList = function () {
  const [show, setShow] = useState<AdminClientShow>("all");
  const [role, setRole] = useState<Role>("ALL");
  const [sort, setSort] = useState<AdminClientSort>("newest");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", sort, show });
  if (role !== "ALL") params.set("role", role);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminClientItem>>({
    url: `${API_ENDPOINTS.admin.clients}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<AdminClientSummary>>({
    url: API_ENDPOINTS.admin.clientsSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const counts = summary?.counts;
  const reset = () => setPage(1);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Clients"
        description="Every person signed in on a company's seat. Suspensions are per company."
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
            <SearchBox value={typed} onChange={setTyped} placeholder="Name, email or company" />
            <AppTabs<AdminClientSort>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={SORTS}
              value={sort}
              onValueChange={(value) => {
                setSort(value);
                reset();
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <AppTabs<Role>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={[
                { value: "ALL", label: "Everyone", count: counts?.total },
                { value: "OWNER", label: "Owners", count: counts?.owners },
                { value: "MEMBER", label: "Members", count: counts?.members },
              ]}
              value={role}
              onValueChange={(value) => {
                setRole(value);
                reset();
              }}
            />
            <FilterChips<AdminClientShow>
              options={[
                { value: "all", label: "Any state" },
                { value: "active", label: "Active", count: counts?.active },
                { value: "idle", label: "Idle", count: counts?.idle },
                { value: "unverified", label: "Unverified email", count: counts?.unverified },
                { value: "no_company", label: "No company", count: counts?.no_company },
                { value: "suspended", label: "Suspended", count: counts?.suspended },
              ]}
              value={show}
              onChange={(value) => {
                setShow(value);
                reset();
              }}
            />
          </div>

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState icon={Users} title="No clients match" description="Try another filter or search." />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Client</span>
                  <span>Company and plan</span>
                  <span>30 days</span>
                  <span>All time</span>
                  <span>Last in</span>
                </div>
                <Stagger key={`${show}-${role}-${sort}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((client) => (
                    <StaggerItem key={client.id}>
                      <ClientRow client={client} />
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
              <TopCard summary={summary} />
              <MixCard summary={summary} />
              <JoinedCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
