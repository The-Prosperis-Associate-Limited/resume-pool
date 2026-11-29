"use client";

import { BadgeCheck, Ban, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ACCOUNT_STATUS, canWrite, formatRelative, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDate, formatDateTime, formatNairaFull, SUBSCRIPTION_STATUS } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminCompanyDetail } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { FlagRow } from "./abuse-list";
import { BackLink, FactRows, Pill, Section } from "./list-controls";
import { ReasonDialog } from "./reason-dialog";
import { ReportSubject } from "./reports-list";

const UsageTile = function ({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: number;
  sub?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <p className="text-muted-foreground text-[13px]">{label}</p>
      <p className={cn("mt-1 text-2xl font-extrabold tabular-nums", tone)}>{value}</p>
      {sub && <p className="text-faint text-xs">{sub}</p>}
    </div>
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
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const { company, usage, plan } = detail;
  const allowed = canWrite(user, "companies");
  const fullDay = usage.daily_allowance !== null && usage.unlocks_today >= usage.daily_allowance;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <span className="truncate">{company.name}</span>
            {company.verified_at && <BadgeCheck className="text-primary size-5 shrink-0" aria-label="Verified" />}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {company.verified_domain ? `Verified as ${company.verified_email}` : "Not verified"} · joined{" "}
            {formatDate(company.created_at)}
          </p>
        </div>
        {allowed &&
          (company.suspended_at ? (
            <Button className="rounded-xl" onClick={() => setDialog("reinstate")}>
              <RotateCcw /> Reinstate
            </Button>
          ) : (
            <Button variant="destructive" className="rounded-xl" onClick={() => setDialog("suspend")}>
              <Ban /> Suspend company
            </Button>
          ))}
      </div>

      {company.suspended_at && (
        <Notice tone="danger">
          Suspended {formatDateTime(company.suspended_at)}
          {company.suspended_by ? ` by ${company.suspended_by}` : ""}: {company.suspended_reason}. Nobody on the team
          can sign in.
        </Notice>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <UsageTile
          label="Unlocks today"
          value={usage.unlocks_today}
          sub={usage.daily_allowance !== null ? `of ${usage.daily_allowance} a day` : "No plan"}
          tone={fullDay ? "text-amber-600" : ""}
        />
        <UsageTile label="Unlocks, 7 days" value={usage.unlocks_week} />
        <UsageTile label="CV downloads, 7 days" value={usage.downloads_week} />
        <UsageTile label="Messages sent, 7 days" value={usage.messages_week} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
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
                      <span className="text-faint text-xs font-normal">
                        {member.role === "OWNER" ? "Owner" : "Member"}
                      </span>
                    </p>
                    <p className="text-muted-foreground truncate text-xs">
                      {member.email}
                      {member.phone_no ? ` · ${member.phone_no}` : ""} · last in {formatRelative(member.last_login)}
                    </p>
                  </div>
                  <Pill style={ACCOUNT_STATUS[member.account_status]} />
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
                    <Pill style={SUBSCRIPTION_STATUS[entry.status]} />
                  </Link>
                </li>
              ))}
              {detail.subscriptions.length === 0 && <li className="text-muted-foreground text-sm">No orders yet.</li>}
            </ul>
          </Section>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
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
                      <Pill style={REPORT_STATUS[report.status]} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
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
