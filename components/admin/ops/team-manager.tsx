"use client";

import { Activity, FileCheck2, FileSearch, MoreHorizontal, ShieldCheck, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { ACCOUNT_STATUS, ADMIN_ROLE_LABEL, ADMIN_ROLES, AREA_LABEL, formatRelative } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminTeamItem, AdminTeamMember, AdminTeamShow, AdminTeamSummary, AdminWorkload } from "@/types/admin-ops";
import type { AdminRole } from "@/types/auth";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, FilterChips, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "./list-controls";
import { InviteDialog, MemberAction, type PendingAction } from "./team-dialogs";

const ROW_GRID = "md:grid md:grid-cols-[minmax(0,2fr)_7.5rem_minmax(0,1.6fr)_6rem_2rem] md:items-center md:gap-4";

export const workParts = (work: AdminWorkload) =>
  [
    [work.reviews, "review", "reviews"],
    [work.payments, "transfer", "transfers"],
    [work.reports + work.flags, "report or flag", "reports and flags"],
    [work.adjustments, "plan change", "plan changes"],
    [work.erasures, "deletion", "deletions"],
  ]
    .filter(([count]) => (count as number) > 0)
    .map(([count, one, many]) => `${count} ${count === 1 ? one : many}`);

export const memberState = (member: AdminTeamMember) =>
  member.account_status !== "ACTIVE"
    ? ACCOUNT_STATUS[member.account_status]
    : member.must_change_password
      ? { label: "Yet to sign in", box: "bg-info-50 text-info", dot: "bg-current" }
      : ACCOUNT_STATUS.ACTIVE;

const ROLE_PLURAL: Record<AdminRole, [string, string]> = {
  SUPER_ADMIN: ["super admin", "super admins"],
  REVIEWER: ["reviewer", "reviewers"],
  FINANCE: ["in finance", "in finance"],
  SUPPORT: ["in support", "in support"],
  READ_ONLY: ["read-only", "read-only"],
};

const total = (work: AdminWorkload) => Object.values(work).reduce((sum, count) => sum + count, 0);

const MemberMenu = function ({
  member,
  onPick,
}: {
  member: AdminTeamMember;
  onPick: (pending: PendingAction) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon-sm"
          variant="ghost"
          className="relative z-10 rounded-lg"
          aria-label={`Manage ${member.name ?? member.email}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onPick({ kind: "role", member })}>Change role</DropdownMenuItem>
        {member.account_status === "SUSPENDED" ? (
          <DropdownMenuItem onSelect={() => onPick({ kind: "reactivate", member })}>Reactivate</DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => onPick({ kind: "suspend", member })}>Suspend</DropdownMenuItem>
        )}
        <DropdownMenuItem variant="destructive" onSelect={() => onPick({ kind: "remove", member })}>
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const MemberRow = function ({
  member,
  self,
  onPick,
}: {
  member: AdminTeamItem;
  self: boolean;
  onPick: (pending: PendingAction) => void;
}) {
  const name = member.name ?? member.email;
  const work = workParts(member.work_30d);
  return (
    <div className={cn("hover:bg-page relative px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}>
      <Link href={`/admin/team/${member.id}`} className="absolute inset-0" aria-label={`Open ${name}`} />
      <div className="flex min-w-0 items-center gap-3">
        <InitialsAvatar name={name} src={member.photo_url} size="md" round />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-[13.5px] font-bold">{name}</span>
            {self && <span className="text-subtle shrink-0 text-[11px] font-semibold">You</span>}
          </p>
          <p className="text-muted-foreground truncate text-xs">{member.email}</p>
        </div>
        <div className="md:hidden">{!self && <MemberMenu member={member} onPick={onPick} />}</div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 md:mt-0 md:block">
        <span className="bg-brand-50 text-primary rounded-full px-2 py-0.5 text-[11px] font-bold">
          {ADMIN_ROLE_LABEL[member.role]}
        </span>
        <StatusBadge kind="custom" style={memberState(member)} className="md:mt-1.5 md:flex md:w-fit" />
      </div>
      <p className={cn("mt-1.5 text-[12.5px] md:mt-0", work.length ? "text-ink-2" : "text-subtle")}>
        {work.length ? work.join(" · ") : "No decisions in 30 days"}
      </p>
      <p className="text-muted-foreground mt-0.5 text-xs md:mt-0 md:text-[13px]">
        <span className="md:hidden">Active </span>
        {member.must_change_password ? "Not yet" : formatRelative(member.last_active_at)}
      </p>
      <div className="hidden md:block">{!self && <MemberMenu member={member} onPick={onPick} />}</div>
    </div>
  );
};

const RolesCard = function ({ summary }: { summary: AdminTeamSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <ShieldCheck className="text-primary" /> Roles
          </>
        }
        sub="Everyone can read every page. The role decides what they may change."
      />
      <ul className="mt-3 grid gap-3">
        {ADMIN_ROLES.map((role) => {
          const areas = summary.access[role.value];
          return (
            <li key={role.value} className="border-line-2 border-t pt-3 first:border-t-0 first:pt-0">
              <p className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="font-bold">{role.label}</span>
                <span className="text-muted-foreground tabular-nums">
                  <b className="text-ink">{summary.counts.roles[role.value]}</b>{" "}
                  {summary.counts.roles[role.value] === 1 ? "admin" : "admins"}
                </span>
              </p>
              <p className="mt-1.5 flex flex-wrap gap-1">
                {areas.length ? (
                  areas.map((area) => (
                    <span
                      key={area}
                      className="bg-page text-ink-2 rounded-full border px-1.75 py-px text-[10.5px] font-semibold"
                    >
                      {AREA_LABEL[area]}
                    </span>
                  ))
                ) : (
                  <span className="text-subtle text-[11.5px]">Can't change anything</span>
                )}
                {role.value === "SUPER_ADMIN" && (
                  <span className="bg-brand-50 text-primary rounded-full px-1.75 py-px text-[10.5px] font-semibold">
                    Admin team
                  </span>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

const WeeklyCard = function ({ summary }: { summary: AdminTeamSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Team decisions per week" sub="Every decision an admin left on record, last 12 weeks" />
      <div className="mt-4">
        <StackedBars
          height={150}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "CV reviews", color: "var(--chart-1)", values: summary.weekly.map((week) => week.reviews) },
            { name: "Billing", color: "var(--chart-3)", values: summary.weekly.map((week) => week.billing) },
            {
              name: "Reports, flags and deletions",
              color: "var(--chart-2)",
              values: summary.weekly.map((week) => week.cases),
            },
          ]}
          ariaLabel="Admin decisions each week by kind, last 12 weeks"
        />
      </div>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AdminTeamSummary }) {
  const { counts, work_30d: work } = summary;
  const roleLine = ADMIN_ROLES.filter((role) => counts.roles[role.value] > 0)
    .map((role) => `${counts.roles[role.value]} ${ROLE_PLURAL[role.value][counts.roles[role.value] === 1 ? 0 : 1]}`)
    .join(" · ");
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Admins" icon={Users} value={counts.total} footer={roleLine || "No admins yet"} />
      <StatCard
        label="Active this week"
        icon={Activity}
        tone="info"
        value={counts.active_week}
        footer={`${counts.invited} yet to sign in · ${counts.suspended} suspended`}
      />
      <StatCard
        label={`Decisions, ${summary.work_days} days`}
        icon={FileCheck2}
        tone="violet"
        value={total(work)}
        spark={summary.weekly.map((week) => week.reviews + week.billing + week.cases)}
        footer="Across the whole team"
      />
      <StatCard
        label={`CV reviews, ${summary.work_days} days`}
        icon={FileSearch}
        tone="amber"
        value={work.reviews}
        footer={`${work.payments} transfers · ${work.reports + work.flags} reports and flags`}
      />
    </Stagger>
  );
};

export const TeamManager = function () {
  const { user } = useSession();
  const superAdmin = user?.admin?.role === "SUPER_ADMIN";
  const [show, setShow] = useState<AdminTeamShow>("all");
  const [role, setRole] = useState<AdminRole | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", show });
  if (role !== "ALL") params.set("role", role);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminTeamItem>>({
    url: `${API_ENDPOINTS.admin.team}?${params}`,
    shouldFetch: superAdmin,
  });
  const { data: summaryData } = useGetData<APIResponse<AdminTeamSummary>>({
    url: API_ENDPOINTS.admin.teamSummary,
    shouldFetch: superAdmin,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const counts = summary?.counts;

  if (user && !superAdmin) {
    return <Notice tone="warning">Only super admins can manage the admin team.</Notice>;
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Admin team"
        description="Who can work in this console, what each role may change, and the decisions each person has made."
      >
        <Button onClick={() => setInviting(true)}>
          <UserPlus /> Invite admin
        </Button>
      </PageHeader>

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
            <SearchBox value={typed} onChange={setTyped} placeholder="Name or email" />
            <AppTabs<AdminTeamShow>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={[
                { value: "all", label: "Everyone", count: counts?.total },
                { value: "active", label: "Active", count: counts?.active },
                { value: "invited", label: "Yet to sign in", count: counts?.invited },
                { value: "suspended", label: "Suspended", count: counts?.suspended },
              ]}
              value={show}
              onValueChange={(value) => {
                setShow(value);
                setPage(1);
              }}
            />
          </div>
          <FilterChips<AdminRole | "ALL">
            options={[
              { value: "ALL", label: "Any role" },
              ...ADMIN_ROLES.map((entry) => ({
                value: entry.value,
                label: entry.label,
                count: counts?.roles[entry.value],
              })),
            ]}
            value={role}
            onChange={(value) => {
              setRole(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState icon={Users} title="No admins match" description="Try another filter or search." />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Admin</span>
                  <span>Role</span>
                  <span>Decisions, 30 days</span>
                  <span>Last active</span>
                  <span />
                </div>
                <Stagger key={`${show}-${role}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((member) => (
                    <StaggerItem key={member.id}>
                      <MemberRow member={member} self={member.id === user?.id} onPick={setPending} />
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
              <RolesCard summary={summary} />
              <WeeklyCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>

      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
      {pending && (
        <MemberAction key={`${pending.kind}-${pending.member.id}`} pending={pending} onClose={() => setPending(null)} />
      )}
    </div>
  );
};
