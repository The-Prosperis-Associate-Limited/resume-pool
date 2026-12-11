"use client";

import {
  BadgeCheck,
  Ban,
  Bookmark,
  Building2,
  CreditCard,
  Download,
  Handshake,
  LockOpen,
  MessagesSquare,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ACCOUNT_STATUS, canWrite, formatRelative, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDate, formatDateTime, formatNairaFull } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminCompanyDetail } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { FlagRow } from "./abuse-list";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section } from "./list-controls";
import { ReasonDialog } from "./reason-dialog";
import { ReportSubject } from "./reports-list";

const DAY_MS = 24 * 60 * 60 * 1000;

const periodDays = (startsAt: string | null, endsAt: string | null) => {
  const now = Date.now();
  const start = startsAt ? new Date(startsAt).getTime() : now;
  const end = endsAt ? new Date(endsAt).getTime() : now;
  return { total: Math.max(1, Math.round((end - start) / DAY_MS)), left: Math.max(0, Math.ceil((end - now) / DAY_MS)) };
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const UsageCard = function ({ detail }: { detail: AdminCompanyDetail }) {
  const { totals, usage } = detail;
  const tiles: [typeof LockOpen, string, number][] = [
    [LockOpen, "CVs unlocked", totals.unlocks],
    [Download, "CV downloads", totals.downloads],
    [Bookmark, "Shortlists", totals.shortlists],
    [Search, "Saved searches", totals.saved_searches],
    [MessagesSquare, "Conversations", totals.conversations],
    [Handshake, "Hires marked", totals.hires],
  ];
  return (
    <Section title="How they use the pool" description="All time, across the whole team">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {tiles.map(([Icon, label, value]) => (
          <div key={label} className="bg-page rounded-[14px] border p-3">
            <dt className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold">
              <Icon className="text-primary size-3.5 shrink-0" /> {label}
            </dt>
            <dd className="mt-1.5 text-lg leading-none font-extrabold tabular-nums">{formatCount(value)}</dd>
          </div>
        ))}
      </dl>
      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[13px] font-bold">Unlocks and downloads per week</p>
          <p className="text-muted-foreground text-xs">
            Last 7 days: {plural(usage.unlocks_week, "unlock")} · {plural(usage.downloads_week, "download")} ·{" "}
            {plural(usage.messages_week, "message")}
          </p>
        </div>
        <StackedBars
          height={150}
          tickEvery={3}
          labels={detail.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "Unlocks", color: "var(--chart-1)", values: detail.weekly.map((week) => week.unlocks) },
            { name: "Downloads", color: "var(--chart-3)", values: detail.weekly.map((week) => week.downloads) },
          ]}
          ariaLabel="CVs the company unlocked and downloaded each week over the last 12 weeks"
        />
      </div>
    </Section>
  );
};

const TeamCard = function ({ detail }: { detail: AdminCompanyDetail }) {
  const most = Math.max(1, ...detail.members.map((member) => member.unlocks_12w));
  const seats = detail.plan?.seats;
  return (
    <Section
      title={
        <>
          <Users className="text-primary" /> Team
        </>
      }
      description={
        seats
          ? `${detail.seats_used} of ${seats} seats in use`
          : `${detail.members.length} ${detail.members.length === 1 ? "person" : "people"}`
      }
    >
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {detail.members.map((member, index) => (
          <li key={member.id}>
            <Link
              href={`/admin/clients/${member.id}`}
              className="hover:bg-page -mx-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[12px] px-2 py-1.5 transition-colors"
            >
              <InitialsAvatar name={member.name ?? member.email} size="sm" round />
              <span className="min-w-0">
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="truncate text-[13.5px] font-bold">{member.name ?? member.email}</span>
                  <span className="text-subtle shrink-0 text-[11px] font-semibold">
                    {member.role === "OWNER" ? "Owner" : "Member"}
                  </span>
                </span>
                <span className="text-muted-foreground block truncate text-xs">
                  {member.email} · last in {formatRelative(member.last_login)}
                </span>
                <span className="mt-1.5 flex items-center gap-2">
                  <Meter
                    className="max-w-40 flex-1"
                    value={(member.unlocks_12w / most) * 100}
                    delay={index * 0.05}
                    label={`${member.unlocks_12w} unlocks in 12 weeks`}
                  />
                  <span className="text-muted-foreground text-[11px] tabular-nums">
                    {member.unlocks_12w} {member.unlocks_12w === 1 ? "unlock" : "unlocks"}, 12 weeks
                  </span>
                </span>
              </span>
              <StatusBadge kind="custom" style={ACCOUNT_STATUS[member.account_status]} />
            </Link>
          </li>
        ))}
      </ul>
      {detail.pending_invites > 0 && (
        <p className="text-muted-foreground text-xs">
          {detail.pending_invites} {detail.pending_invites === 1 ? "invite is" : "invites are"} waiting to be accepted.
        </p>
      )}
    </Section>
  );
};

const PlanCard = function ({ detail }: { detail: AdminCompanyDetail }) {
  const { plan, usage, queued } = detail;
  if (!plan) {
    return (
      <Section
        title={
          <>
            <CreditCard className="text-primary" /> Plan
          </>
        }
      >
        <p className="text-muted-foreground text-[13px]">
          {detail.totals.paid > 0
            ? "No active plan. They have paid before, so this is a lapsed company."
            : "No active plan, and they have never paid."}
        </p>
        {queued && (
          <Notice tone="brand">
            {queued.plan_name} is paid and starts {formatDate(queued.starts_at)}.
          </Notice>
        )}
      </Section>
    );
  }
  const { total, left } = periodDays(plan.starts_at, plan.ends_at);
  const used = usage.daily_allowance ? (usage.unlocks_today / usage.daily_allowance) * 100 : 0;
  return (
    <Section
      title={
        <>
          <CreditCard className="text-primary" /> Plan
        </>
      }
      action={
        <Link href={`/admin/subscriptions/${plan.reference}`} className="text-primary font-mono text-xs font-semibold">
          {plan.reference}
        </Link>
      }
    >
      <p className="text-[15px] font-extrabold">
        {plan.plan_name}{" "}
        <span className="text-muted-foreground text-[13px] font-semibold">
          · {plan.daily_unlocks}/day · {plan.seats} {plan.seats === 1 ? "seat" : "seats"}
        </span>
      </p>
      <div>
        <p className="mb-1.5 flex justify-between text-[12.5px]">
          <span className="font-semibold">Unlocks today</span>
          <span className={cn("tabular-nums", used >= 100 ? "text-warn font-bold" : "text-muted-foreground")}>
            {usage.unlocks_today} of {usage.daily_allowance}
          </span>
        </p>
        <Meter value={used} label="Share of today's unlocks used" fillClassName={cn(used >= 100 && "bg-warn")} />
      </div>
      <div>
        <p className="mb-1.5 flex justify-between text-[12.5px]">
          <span className="font-semibold">Period</span>
          <span className={cn("tabular-nums", left <= 7 ? "text-warn font-bold" : "text-muted-foreground")}>
            {left} of {total} days left
          </span>
        </p>
        <Meter value={((total - left) / total) * 100} delay={0.05} label="Share of the period used" />
        <p className="text-subtle mt-1.5 text-[11.5px]">
          {formatDate(plan.starts_at)} – {formatDate(plan.ends_at)}
        </p>
      </div>
      {queued ? (
        <Notice tone="brand">
          Renewal paid: {queued.plan_name} starts {formatDate(queued.starts_at)}.
        </Notice>
      ) : (
        left <= 7 && <Notice tone="warning">Ends in {left} days with no renewal paid yet.</Notice>
      )}
    </Section>
  );
};

export const CompanyDetail = function ({ id }: { id: string }) {
  const { user } = useSession();
  const [dialog, setDialog] = useState<"suspend" | "reinstate" | null>(null);
  const { data, error } = useGetData<APIResponse<AdminCompanyDetail>>({
    url: API_ENDPOINTS.admin.company(id),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;

  const suspend = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.suspendCompany(id),
    onSuccessMessage: "Company suspended. Every member has been signed out.",
    onSuccess: () => setDialog(null),
  });
  const reinstate = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.reinstateCompany(id),
    onSuccessMessage: "Company reinstated",
    onSuccess: () => setDialog(null),
  });

  const back = <BackLink href="/admin/companies" label="Companies" />;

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

  const { company, usage, plan } = detail;
  const allowed = canWrite(user, "companies");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<InitialsAvatar name={company.name} size="lg" />}
        title={company.name}
        badge={
          company.suspended_at ? (
            <StatusBadge kind="custom" style={ACCOUNT_STATUS.SUSPENDED} />
          ) : company.verified_at ? (
            <BadgeCheck className="text-primary size-5 shrink-0" aria-label="Verified" />
          ) : undefined
        }
        sub={`${company.verified_domain ? `Verified as ${company.verified_email}` : "Not verified"} · joined ${formatDate(company.created_at)}`}
        facts={[
          ["Plan", plan ? `${plan.plan_name} to ${formatDate(plan.ends_at, false)}` : "None"],
          [
            "Unlocks today",
            usage.daily_allowance !== null ? `${usage.unlocks_today} of ${usage.daily_allowance}` : usage.unlocks_today,
          ],
          ["Seats", plan ? `${detail.seats_used} of ${plan.seats}` : detail.seats_used],
          ["Paid, all time", formatNairaFull(detail.totals.paid)],
        ]}
      />

      {company.suspended_at && (
        <Notice tone="danger">
          Suspended {formatDateTime(company.suspended_at)}
          {company.suspended_by ? ` by ${company.suspended_by}` : ""}: {company.suspended_reason}. Nobody on the team
          can sign in.
        </Notice>
      )}
      {!company.suspended_at && company.open_flags > 0 && (
        <Notice tone="warning">
          {company.open_flags} open abuse {company.open_flags === 1 ? "flag" : "flags"} for this company.{" "}
          <Link href="/admin/abuse" className="font-semibold underline underline-offset-2">
            Review in abuse watch
          </Link>
        </Notice>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <UsageCard detail={detail} />
          <TeamCard detail={detail} />

          <Section title="Orders and plans" description="The last 10, newest first">
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
              {detail.subscriptions.map((entry) => (
                <li key={entry.reference}>
                  <Link
                    href={`/admin/subscriptions/${entry.reference}`}
                    className="hover:bg-page -mx-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-[10px] px-2 py-2 text-[13px] transition-colors"
                  >
                    <span className="min-w-0 truncate">
                      <span className="font-mono font-semibold">{entry.reference}</span> · {entry.plan_name}
                    </span>
                    <StatusBadge kind="subscription" status={entry.status} />
                    <span className="text-muted-foreground col-span-2 truncate text-xs">
                      {formatNairaFull(entry.amount)} ·{" "}
                      {entry.starts_at
                        ? `${formatDate(entry.starts_at, false)} – ${formatDate(entry.ends_at)}`
                        : `ordered ${formatDate(entry.created_at)}`}
                    </span>
                  </Link>
                </li>
              ))}
              {detail.subscriptions.length === 0 && (
                <li className="text-muted-foreground text-[13px]">No orders yet.</li>
              )}
            </ul>
          </Section>

          <Section title="Abuse watch" description="The last 10 flags for this company">
            {detail.flags.length === 0 ? (
              <p className="text-muted-foreground text-[13px]">Nothing unusual.</p>
            ) : (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
                {detail.flags.map((flag) => (
                  <FlagRow key={flag.id} flag={flag} />
                ))}
              </div>
            )}
          </Section>
        </div>

        <div className={COLUMN}>
          <PlanCard detail={detail} />

          <Section
            title={
              <>
                <Building2 className="text-primary" /> Company
              </>
            }
          >
            <FactRows
              rows={[
                ["Verified", company.verified_at ? formatDate(company.verified_at) : "Not yet"],
                ["Domain", company.verified_domain ?? "–"],
                ["Verified with", company.verified_email ?? "–"],
                ["Joined", formatDate(company.created_at)],
                ["Team notes", formatCount(detail.totals.notes)],
              ]}
            />
          </Section>

          <Section title="Reports" description="By or about this company">
            {detail.reports.length === 0 ? (
              <p className="text-muted-foreground text-[13px]">No reports by or about this company.</p>
            ) : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
                {detail.reports.map((report) => (
                  <li key={report.id}>
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="hover:bg-page -mx-2 flex items-center justify-between gap-3 rounded-[10px] px-2 py-1.5 text-[13px] transition-colors"
                    >
                      <span className="min-w-0 truncate">
                        <ReportSubject report={report} /> · {report.reason_label}
                      </span>
                      <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {allowed && (
            <Section
              title={company.suspended_at ? "Suspended" : "Danger zone"}
              description={company.suspended_at ? "Emails every member" : "Emails every member with the reason"}
              className={cn(!company.suspended_at && "border-destructive/25")}
            >
              {company.suspended_at ? (
                <Button onClick={() => setDialog("reinstate")}>
                  <RotateCcw /> Reinstate company
                </Button>
              ) : (
                <>
                  <p className="text-muted-foreground text-[12.5px]">
                    Signs out every member and pauses the plan. Use it for scraping or abuse.
                  </p>
                  <Button variant="danger" onClick={() => setDialog("suspend")}>
                    <Ban /> Suspend company
                  </Button>
                </>
              )}
            </Section>
          )}
        </div>
      </div>

      <ReasonDialog
        isOpen={dialog === "suspend"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={`Suspend ${company.name}?`}
        description="Every member is signed out and refused at sign-in. Unlocks, CVs, messages and payments stop until you reinstate. Its open abuse flags close as dealt with."
        label="Reason (emailed to the team)"
        placeholder="e.g. Unlocking and downloading CVs at a rate that looks like scraping"
        confirmLabel="Suspend company"
        destructive
        isSubmitting={suspend.isPending}
        onConfirm={(reason) => suspend.mutate({ reason })}
      />
      <ReasonDialog
        isOpen={dialog === "reinstate"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={`Reinstate ${company.name}?`}
        description="Members can sign in again and a plan still in date carries on. Time lost isn't added back; extend the plan from its page if it should be."
        label="Reason (kept on the record)"
        placeholder="e.g. Owner explained a hiring drive; limits agreed"
        confirmLabel="Reinstate"
        isSubmitting={reinstate.isPending}
        onConfirm={(reason) => reinstate.mutate({ reason })}
      />
    </div>
  );
};
