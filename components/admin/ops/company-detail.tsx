"use client";

import { BadgeCheck, Ban, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ACCOUNT_STATUS, canWrite, formatRelative, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDate, formatDateTime, formatNairaFull } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminCompanyDetail } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { FlagRow } from "./abuse-list";
import { StatusBadge } from "@/components/shared/status-badge";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section } from "./list-controls";
import { ReasonDialog } from "./reason-dialog";
import { ReportSubject } from "./reports-list";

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
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const { company, usage, plan } = detail;
  const allowed = canWrite(user, "companies");
  const fullDay = usage.daily_allowance !== null && usage.unlocks_today >= usage.daily_allowance;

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
          [
            "Unlocks today",
            <span key="u" className={cn(fullDay && "text-warn")}>
              {usage.unlocks_today}
              {usage.daily_allowance !== null ? ` of ${usage.daily_allowance}` : " · no plan"}
            </span>,
          ],
          ["Unlocks, 7 days", usage.unlocks_week],
          ["CV downloads, 7 days", usage.downloads_week],
          ["Messages, 7 days", usage.messages_week],
        ]}
      />

      {company.suspended_at && (
        <Notice tone="danger">
          Suspended {formatDateTime(company.suspended_at)}
          {company.suspended_by ? ` by ${company.suspended_by}` : ""}: {company.suspended_reason}. Nobody on the team
          can sign in.
        </Notice>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <Section
            title="Team"
            description={`${detail.members.length} member${detail.members.length === 1 ? "" : "s"}`}
          >
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
              {detail.members.map((member) => (
                <li key={member.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {member.name ?? member.email}{" "}
                      <span className="text-subtle text-xs font-normal">
                        {member.role === "OWNER" ? "Owner" : "Member"}
                      </span>
                    </p>
                    <p className="text-muted-foreground truncate text-xs">
                      {member.email}
                      {member.phone_no ? ` · ${member.phone_no}` : ""} · last in {formatRelative(member.last_login)}
                    </p>
                  </div>
                  <StatusBadge kind="custom" style={ACCOUNT_STATUS[member.account_status]} />
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Orders and plans">
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
              {detail.subscriptions.map((entry) => (
                <li key={entry.reference}>
                  <Link
                    href={`/admin/subscriptions/${entry.reference}`}
                    className="hover:bg-page -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm"
                  >
                    <span className="min-w-0 truncate">
                      <span className="font-mono">{entry.reference}</span> · {entry.plan_name} ·{" "}
                      {formatNairaFull(entry.amount)}
                    </span>
                    <StatusBadge kind="subscription" status={entry.status} />
                  </Link>
                </li>
              ))}
              {detail.subscriptions.length === 0 && <li className="text-muted-foreground text-sm">No orders yet.</li>}
            </ul>
          </Section>

          <Section title="Abuse watch" description="The last 10 flags for this company.">
            {detail.flags.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nothing unusual.</p>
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
          <Section title="Plan">
            {plan ? (
              <FactRows
                rows={[
                  [
                    "Plan",
                    `${plan.plan_name} · ${plan.daily_unlocks}/day · ${plan.seats} seat${plan.seats === 1 ? "" : "s"}`,
                  ],
                  ["Period", `${formatDate(plan.starts_at)} – ${formatDate(plan.ends_at)}`],
                  [
                    "Reference",
                    <Link
                      key="r"
                      href={`/admin/subscriptions/${plan.reference}`}
                      className="text-primary font-mono font-semibold"
                    >
                      {plan.reference}
                    </Link>,
                  ],
                ]}
              />
            ) : (
              <p className="text-muted-foreground text-sm">No active plan.</p>
            )}
          </Section>

          <Section title="Reports">
            {detail.reports.length === 0 ? (
              <p className="text-muted-foreground text-sm">No reports by or about this company.</p>
            ) : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
                {detail.reports.map((report) => (
                  <li key={report.id}>
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="hover:bg-page -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm"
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
              className={cn(!company.suspended_at && "border-destructive/25")}
            >
              {company.suspended_at ? (
                <Button onClick={() => setDialog("reinstate")}>
                  <RotateCcw /> Reinstate company
                </Button>
              ) : (
                <Button variant="danger" onClick={() => setDialog("suspend")}>
                  <Ban /> Suspend company
                </Button>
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
