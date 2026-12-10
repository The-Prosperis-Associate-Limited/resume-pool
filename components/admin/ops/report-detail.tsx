"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, formatRelative, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDateTime } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminReportDetail, ReportAction } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { BackLink, FactRows, Section } from "./list-controls";
import { ReportSubject } from "./reports-list";

const CV_ACTIONS: { value: ReportAction; label: string; hint: string }[] = [
  { value: "PAUSE", label: "Pause the profile", hint: "It leaves search until the candidate fixes it and unpauses." },
  {
    value: "REMOVE",
    label: "Remove the profile",
    hint: "Final. Companies that unlocked it can no longer open the CV.",
  },
  { value: "NONE", label: "No action", hint: "The report was right, but nothing needs doing now." },
];

const THREAD_ACTIONS: { value: ReportAction; label: string; hint: string }[] = [
  {
    value: "LOCK_THREAD",
    label: "Lock the conversation",
    hint: "Neither side can send. The candidate can unblock it later.",
  },
  { value: "NONE", label: "No action here", hint: "Suspend the company from its page if it's abuse." },
];

const Decision = function ({ detail }: { detail: AdminReportDetail }) {
  const { report } = detail;
  const isThread = report.kind === "THREAD";
  const actions = isThread ? THREAD_ACTIONS : CV_ACTIONS;
  const [outcome, setOutcome] = useState<"VALID" | "DISMISSED">("VALID");
  const [action, setAction] = useState<ReportAction>(actions[0].value);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const needsReason = outcome === "VALID" && (action === "PAUSE" || action === "REMOVE");
  const reasonShort = needsReason && reason.trim().length < 10;

  const resolve = useSubmitData<Record<string, unknown>>({
    url: API_ENDPOINTS.admin.resolveReport(report.id),
    onSuccessMessage: outcome === "VALID" ? "Report upheld" : "Report dismissed",
  });

  return (
    <Section
      title="Decide"
      description="Every open report on this subject closes with this one, and the reporters are told."
    >
      <div className="bg-page grid grid-cols-2 rounded-xl border p-0.5">
        {(["VALID", "DISMISSED"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setOutcome(value)}
            className={cn(
              "rounded-lg py-2 text-sm font-semibold transition-colors",
              outcome === value ? "bg-white shadow-sm" : "text-muted-foreground",
            )}
          >
            {value === "VALID" ? "Uphold" : "Dismiss"}
          </button>
        ))}
      </div>

      {outcome === "VALID" && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2" role="radiogroup" aria-label="Action">
          {actions.map((entry) => (
            <label
              key={entry.value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors",
                action === entry.value ? "border-primary bg-brand-50/60" : "hover:border-brand-600/40",
              )}
            >
              <input
                type="radio"
                name="action"
                checked={action === entry.value}
                onChange={() => setAction(entry.value)}
                className="accent-primary mt-1"
              />
              <span>
                <span className="block text-sm font-semibold">{entry.label}</span>
                <span className="text-muted-foreground block text-xs">{entry.hint}</span>
              </span>
            </label>
          ))}
        </div>
      )}

      {needsReason && (
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">What the candidate will read</span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            maxLength={500}
            placeholder="e.g. Your CV lists an ACCA membership we couldn't confirm. Correct it before unpausing."
            className="bg-page focus:border-primary rounded-xl border px-3 py-2 text-sm outline-none"
          />
          {reasonShort && reason && <span className="text-destructive text-xs">At least 10 characters</span>}
        </label>
      )}

      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">Internal note (optional)</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Only admins see this"
          className="bg-page focus:border-primary rounded-xl border px-3 py-2 text-sm outline-none"
        />
      </label>

      <Button
        className="h-11 rounded-xl"
        variant={outcome === "VALID" && action === "REMOVE" ? "destructive" : "default"}
        disabled={reasonShort}
        isLoading={resolve.isPending}
        onClick={() =>
          resolve.mutate(
            outcome === "VALID"
              ? {
                  outcome,
                  action,
                  ...(needsReason && { reason: reason.trim() }),
                  ...(note.trim() && { note: note.trim() }),
                }
              : { outcome, ...(note.trim() && { note: note.trim() }) },
          )
        }
      >
        {outcome === "DISMISSED" ? "Dismiss report" : actions.find((entry) => entry.value === action)?.label}
      </Button>
    </Section>
  );
};

export const ReportDetail = function ({ id }: { id: string }) {
  const { user } = useSession();
  const { data, error } = useGetData<APIResponse<AdminReportDetail>>({
    url: API_ENDPOINTS.admin.report(id),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;
  const back = <BackLink href="/admin/reports" label="Reports" />;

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

  const { report } = detail;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {back}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-xl font-extrabold tracking-tight">
          <ReportSubject report={report} />
        </h1>
        <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <Section title={report.reason_label} description={`Filed ${formatDateTime(report.created_at)}`}>
            {report.details && (
              <p className="bg-page rounded-xl border p-3 text-sm whitespace-pre-line">{report.details}</p>
            )}
            <FactRows
              rows={[
                [
                  "Reported by",
                  report.reporter ? `${report.reporter.name ?? "–"} · ${report.reporter.email}` : "Deleted account",
                ],
                ...(report.kind === "CV"
                  ? ([["Their company", report.reporter?.company?.name ?? "–"]] as [string, React.ReactNode][])
                  : []),
                [
                  "Candidate",
                  report.candidate ? (
                    <span key="c" className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/candidates/${report.candidate.public_ref}`}
                        className="text-primary font-semibold"
                      >
                        {report.candidate.public_ref}
                      </Link>
                      {report.candidate.name} <StatusBadge status={report.candidate.status} />
                    </span>
                  ) : (
                    "Deleted their account"
                  ),
                ],
                ...(report.company
                  ? ([
                      [
                        report.kind === "THREAD" ? "Reported company" : "Company",
                        <Link
                          key="co"
                          href={`/admin/companies/${report.company.id}`}
                          className="text-primary inline-flex items-center gap-1 font-semibold"
                        >
                          {report.company.name} <ExternalLink className="size-3.5" />
                        </Link>,
                      ],
                    ] as [string, React.ReactNode][])
                  : []),
              ]}
            />
          </Section>

          {report.kind === "THREAD" && (
            <Section
              title="The conversation"
              description={
                report.thread?.blocked_at ? "Locked: neither side can send." : "Shown because it was reported."
              }
            >
              {detail.messages.length === 0 ? (
                <p className="text-muted-foreground text-sm">No messages left in this conversation.</p>
              ) : (
                <ol className="grid max-h-[480px] grid-cols-[minmax(0,1fr)] gap-2 overflow-y-auto pr-1">
                  {detail.messages.map((message) => (
                    <li
                      key={message.id}
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                        message.side === "COMPANY"
                          ? "bg-page justify-self-start border"
                          : "bg-brand-50 justify-self-end",
                      )}
                    >
                      <p className="text-subtle text-[11px] font-semibold">
                        {message.side === "COMPANY" ? (message.sender ?? report.company?.name) : "Candidate"} ·{" "}
                        {formatDateTime(message.sent_at)}
                      </p>
                      <p className="whitespace-pre-line">{message.body}</p>
                    </li>
                  ))}
                </ol>
              )}
            </Section>
          )}

          {detail.related.length > 0 && (
            <Section title="Other reports on this subject">
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
                {detail.related.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/admin/reports/${entry.id}`} className="min-w-0 truncate hover:underline">
                      {entry.reason_label}
                      {entry.reporter?.company ? ` · ${entry.reporter.company.name}` : ""}
                    </Link>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="text-subtle text-xs">{formatRelative(entry.created_at)}</span>
                      <StatusBadge kind="custom" style={REPORT_STATUS[entry.status]} />
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          {report.status === "OPEN" ? (
            canWrite(user, "reports") ? (
              <Decision detail={detail} />
            ) : (
              <Notice tone="brand">Your admin role can read reports but not decide them.</Notice>
            )
          ) : (
            <Section
              title={report.status === "VALID" ? "Upheld" : "Dismissed"}
              description={`${report.resolved_by ?? "An admin"} · ${formatDateTime(report.resolved_at)}`}
            >
              {report.resolution_note ? (
                <p className="text-sm whitespace-pre-line">{report.resolution_note}</p>
              ) : (
                <p className="text-muted-foreground text-sm">No note was left.</p>
              )}
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};
