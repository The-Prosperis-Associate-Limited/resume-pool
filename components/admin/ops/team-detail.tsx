"use client";

import { Banknote, Check, FileSearch, Flag, ShieldAlert, ShieldCheck, Trash2, UserCog, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActivityFeed } from "@/components/admin/activity-feed";
import { StackedBars } from "@/components/charts/stacked-bars";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { ADMIN_ROLE_LABEL, ADMIN_ROLES, AREA_LABEL, AREAS, formatRelative } from "@/lib/admin-ops";
import { formatDate, formatDateTime } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminTeamDetail, AdminWorkload } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section } from "./list-controls";
import { MemberAction, type PendingAction } from "./team-dialogs";
import { memberState } from "./team-manager";

const sum = (work: AdminWorkload) => Object.values(work).reduce((total, count) => total + count, 0);

const WorkCard = function ({ detail }: { detail: AdminTeamDetail }) {
  const tiles: [typeof FileSearch, string, number, number][] = [
    [FileSearch, "CVs reviewed", detail.work_30d.reviews, detail.work_all.reviews],
    [Banknote, "Transfers checked", detail.work_30d.payments, detail.work_all.payments],
    [Flag, "Reports decided", detail.work_30d.reports, detail.work_all.reports],
    [ShieldAlert, "Flags reviewed", detail.work_30d.flags, detail.work_all.flags],
    [UserCog, "Plan changes", detail.work_30d.adjustments, detail.work_all.adjustments],
    [Trash2, "Accounts deleted", detail.work_30d.erasures, detail.work_all.erasures],
  ];
  return (
    <Section title="Decisions" description={`Last ${detail.work_days} days, with the all-time count beneath`}>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {tiles.map(([Icon, label, recent, all]) => (
          <div key={label} className="bg-page rounded-[14px] border p-3">
            <dt className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold">
              <Icon className="text-primary size-3.5 shrink-0" /> {label}
            </dt>
            <dd className="mt-1.5 text-lg leading-none font-extrabold tabular-nums">{formatCount(recent)}</dd>
            <dd className="text-subtle mt-1 text-[11px] tabular-nums">{formatCount(all)} in all</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="mb-2 text-[13px] font-bold">Per week</p>
        <StackedBars
          height={150}
          tickEvery={3}
          labels={detail.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "CV reviews", color: "var(--chart-1)", values: detail.weekly.map((week) => week.reviews) },
            { name: "Billing", color: "var(--chart-3)", values: detail.weekly.map((week) => week.billing) },
            {
              name: "Reports, flags and deletions",
              color: "var(--chart-2)",
              values: detail.weekly.map((week) => week.cases),
            },
          ]}
          ariaLabel="This admin's decisions each week by kind, last 12 weeks"
        />
      </div>
    </Section>
  );
};

const AccessCard = function ({ detail }: { detail: AdminTeamDetail }) {
  const role = ADMIN_ROLES.find((entry) => entry.value === detail.member.role);
  return (
    <Section
      title={
        <>
          <ShieldCheck className="text-primary" /> What they can change
        </>
      }
      description={`${role?.label}: ${role?.description.toLowerCase()}. Everyone can read every page.`}
    >
      <ul className="grid gap-2 text-[13px]">
        {AREAS.map((area) => {
          const allowed = detail.write_areas.includes(area);
          return (
            <li key={area} className={allowed ? "flex gap-2 font-semibold" : "text-subtle flex gap-2"}>
              {allowed ? (
                <Check className="text-success mt-0.5 size-3.5 shrink-0" />
              ) : (
                <X className="mt-0.5 size-3.5 shrink-0" />
              )}
              {AREA_LABEL[area]}
            </li>
          );
        })}
        <li className={detail.member.role === "SUPER_ADMIN" ? "flex gap-2 font-semibold" : "text-subtle flex gap-2"}>
          {detail.member.role === "SUPER_ADMIN" ? (
            <Check className="text-success mt-0.5 size-3.5 shrink-0" />
          ) : (
            <X className="mt-0.5 size-3.5 shrink-0" />
          )}
          Admin team
        </li>
      </ul>
    </Section>
  );
};

export const TeamDetail = function ({ id }: { id: string }) {
  const { user } = useSession();
  const router = useRouter();
  const superAdmin = user?.admin?.role === "SUPER_ADMIN";
  const [pending, setPending] = useState<PendingAction | null>(null);
  const { data, error } = useGetData<APIResponse<AdminTeamDetail>>({
    url: `${API_ENDPOINTS.admin.teamMember(id)}`,
    shouldFetch: superAdmin,
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;
  const back = <BackLink href="/admin/team" label="Admin team" />;

  if (user && !superAdmin) {
    return <Notice tone="warning">Only super admins can manage the admin team.</Notice>;
  }

  if (error) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {back}
        <Notice tone="danger">{error.message}</Notice>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {back}
        <Skeleton className="h-44 rounded-[22px]" />
        <div className={DETAIL_GRID}>
          <Skeleton className="h-96 rounded-[18px]" />
          <Skeleton className="h-80 rounded-[18px]" />
        </div>
      </div>
    );
  }

  const { member } = detail;
  const name = member.name ?? member.email;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<InitialsAvatar name={name} src={member.photo_url} size="lg" round />}
        title={detail.is_you ? `${name} (you)` : name}
        badge={<StatusBadge kind="custom" style={memberState(member)} />}
        sub={[member.email, member.invited_by ? `invited by ${member.invited_by}` : null].filter(Boolean).join(" · ")}
        facts={[
          ["Role", ADMIN_ROLE_LABEL[member.role]],
          ["Last active", member.must_change_password ? "Not yet" : formatRelative(member.last_active_at)],
          [`Decisions, ${detail.work_days} days`, formatCount(sum(detail.work_30d))],
          ["Joined", formatDate(member.joined_at)],
        ]}
      />

      {member.must_change_password && member.account_status === "ACTIVE" && (
        <Notice tone="info">
          They haven&apos;t signed in yet. They&apos;ll set their own password the first time they do.
        </Notice>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <WorkCard detail={detail} />
          <Section title="Recent decisions" description="The latest things they decided, newest first">
            <ActivityFeed entries={detail.activity} empty="No decisions yet." />
          </Section>
        </div>

        <div className={COLUMN}>
          <AccessCard detail={detail} />
          <Section title="Account">
            <FactRows
              rows={[
                ["Email", member.email],
                ["Invited by", member.invited_by ?? "Set up with the console"],
                ["Joined", formatDateTime(member.joined_at)],
                [
                  "Last active",
                  member.must_change_password ? "Hasn't signed in" : formatDateTime(member.last_active_at),
                ],
              ]}
            />
          </Section>
          {detail.is_you ? (
            <Section title="Your account">
              <p className="text-muted-foreground text-[13px]">
                Another super admin changes your role or access. Your own details are in Settings.
              </p>
            </Section>
          ) : (
            <>
              <Section title="Access">
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setPending({ kind: "role", member })}>
                    <UserCog /> Change role
                  </Button>
                  {member.account_status === "SUSPENDED" ? (
                    <Button onClick={() => setPending({ kind: "reactivate", member })}>Reactivate</Button>
                  ) : (
                    <Button variant="destructive" onClick={() => setPending({ kind: "suspend", member })}>
                      Suspend
                    </Button>
                  )}
                </div>
              </Section>
              <Section title="Danger zone" className="border-destructive/25">
                <p className="text-muted-foreground text-[12.5px]">
                  Deletes their admin account for good. Their decisions stay on record without their name.
                </p>
                <Button variant="danger" onClick={() => setPending({ kind: "remove", member })}>
                  <Trash2 /> Remove admin
                </Button>
              </Section>
            </>
          )}
        </div>
      </div>

      {pending && (
        <MemberAction
          key={`${pending.kind}-${pending.member.id}`}
          pending={pending}
          onClose={() => setPending(null)}
          onRemoved={() => router.replace("/admin/team")}
        />
      )}
    </div>
  );
};
