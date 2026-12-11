"use client";

import { Ban, CircleCheck, CircleX, ExternalLink, Flag, Gavel, Lock, MessagesSquare, Trash2 } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Collapse } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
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
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AdminReport, AdminReportDetail, ReportAction } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section, TEXTAREA } from "./list-controls";
import { formatAge, ReportKindIcon, ReportSubject } from "./reports-list";

interface ActionOption {
  value: ReportAction;
  label: string;
  hint: string;
  icon: typeof Ban;
}

const CV_ACTIONS: ActionOption[] = [
  {
    value: "PAUSE",
    label: "Pause the profile",
    hint: "It leaves search until the candidate fixes it and unpauses.",
    icon: Ban,
  },
  {
    value: "REMOVE",
    label: "Remove the profile",
    hint: "Final. Companies that unlocked it can no longer open the CV.",
    icon: Trash2,
  },
  { value: "NONE", label: "No action", hint: "The report was right, but nothing needs doing now.", icon: CircleCheck },
];

const THREAD_ACTIONS: ActionOption[] = [
  {
    value: "LOCK_THREAD",
    label: "Lock the conversation",
    hint: "Neither side can send. The candidate can unblock it later.",
    icon: Lock,
  },
  {
    value: "NONE",
    label: "No action here",
    hint: "Suspend the company from its page if it's abuse.",
    icon: CircleCheck,
  },
];

type Outcome = "VALID" | "DISMISSED";

const PreviewCard = function ({ who, children }: { who: string; children: React.ReactNode }) {
  return (
    <div className="bg-page rounded-[14px] border p-3.5">
      <p className="text-muted-foreground mb-1 text-[11px] font-bold tracking-wide uppercase">{who}</p>
      <div className="text-[13px] whitespace-pre-line">{children}</div>
    </div>
  );
};

const Decision = function ({ detail }: { detail: AdminReportDetail }) {
  const { report } = detail;
  const isThread = report.kind === "THREAD";
  const actions = isThread ? THREAD_ACTIONS : CV_ACTIONS;
  const [outcome, setOutcome] = useState<Outcome>("VALID");
  const [action, setAction] = useState<ReportAction>(actions[0].value);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const needsReason = outcome === "VALID" && (action === "PAUSE" || action === "REMOVE");
  const reasonShort = needsReason && reason.trim().length < 10;
  const chosen = actions.find((entry) => entry.value === action);
  const openOnSubject = [report, ...detail.related.filter((entry) => entry.status === "OPEN")];
  const closing = openOnSubject.length;
  const reporters = new Set(openOnSubject.map((entry) => entry.reporter?.id).filter(Boolean)).size;

  const resolve = useSubmitData<Record<string, unknown>>({
    url: API_ENDPOINTS.admin.resolveReport(report.id),
    onSuccessMessage: outcome === "VALID" ? "Report upheld" : "Report dismissed",
    onSuccess: () => setConfirming(false),
  });

  const submit = () =>
    resolve.mutate(
      outcome === "VALID"
        ? { outcome, action, ...(needsReason && { reason: reason.trim() }), ...(note.trim() && { note: note.trim() }) }
        : { outcome, ...(note.trim() && { note: note.trim() }) },
    );

  const label = outcome === "DISMISSED" ? "Dismiss report" : (chosen?.label ?? "Uphold");

  return (
    <Section
      title={
        <>
          <Gavel className="text-primary" /> Decide
        </>
      }
      description={
        closing > 1
          ? `This closes all ${closing} open reports on this subject, and ${reporters > 1 ? "every reporter is" : "the reporter is"} told.`
          : "The reporter is told the outcome."
      }
    >
      <AppTabs<Outcome>
        fill
        tabs={[
          { value: "VALID", label: "Uphold" },
          { value: "DISMISSED", label: "Dismiss" },
        ]}
        value={outcome}
        onValueChange={setOutcome}
      />

      <Collapse show={outcome === "VALID"}>
        <LayoutGroup id="report-action">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2" role="radiogroup" aria-label="Action">
            {actions.map((entry) => {
              const on = action === entry.value;
              const Icon = entry.icon;
              return (
                <button
                  key={entry.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setAction(entry.value)}
                  className={cn(
                    "relative flex gap-3 rounded-[14px] border p-3 text-left transition-colors",
                    on ? "border-transparent" : "hover:border-brand-600/40 bg-white",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="report-action-pill"
                      transition={SPRING}
                      className={cn(
                        "absolute inset-0 rounded-[14px] border",
                        entry.value === "REMOVE" ? "border-rose/50 bg-rose-50" : "border-primary bg-brand-50/70",
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "relative grid size-8 shrink-0 place-items-center rounded-[10px]",
                      entry.value === "REMOVE" ? "text-rose bg-white" : "text-primary bg-white",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="relative">
                    <span className="block text-sm font-semibold">{entry.label}</span>
                    <span className="text-muted-foreground block text-xs">{entry.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </Collapse>

      <Collapse show={needsReason}>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-semibold">What the candidate will read</span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            maxLength={500}
            placeholder="e.g. Your CV lists an ACCA membership we couldn't confirm. Correct it before unpausing."
            className={TEXTAREA}
          />
          <span className={cn("text-xs", reasonShort && reason ? "text-destructive" : "text-subtle")}>
            {reasonShort ? "At least 10 characters" : `${reason.trim().length} / 500`}
          </span>
        </label>
      </Collapse>

      <label className="grid gap-1.5">
        <span className="text-[13px] font-semibold">Internal note (optional)</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Only admins see this"
          className={TEXTAREA}
        />
      </label>

      <Button
        size="lg"
        variant={outcome === "VALID" && action === "REMOVE" ? "danger" : "default"}
        disabled={reasonShort}
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>

      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={outcome === "DISMISSED" ? "Dismiss this report?" : `${label}?`}
        description={
          outcome === "DISMISSED"
            ? "Nothing changes for the subject. The report closes as no problem found."
            : (chosen?.hint ?? "The report closes as upheld.")
        }
        confirmLabel={label}
        confirmVariant={outcome === "VALID" && action === "REMOVE" ? "destructive" : "default"}
        tone={outcome === "VALID" && action === "REMOVE" ? "danger" : outcome === "VALID" ? "warning" : "neutral"}
        icon={outcome === "DISMISSED" ? CircleX : (chosen?.icon ?? Gavel)}
        onConfirm={submit}
        isLoading={resolve.isPending}
      >
        <div className="grid gap-2.5">
          {needsReason && (
            <PreviewCard who={`${report.candidate?.public_ref ?? "The candidate"} will read`}>
              {reason.trim()}
            </PreviewCard>
          )}
          <PreviewCard who={reporters > 1 ? `${reporters} reporters are told` : "The reporter is told"}>
            {outcome === "VALID"
              ? "Our team agreed with the report and has acted on it."
              : "Our team looked into it and didn't find a problem that needed action."}
          </PreviewCard>
        </div>
      </ConfirmDialog>
    </Section>
  );
};

const Decided = function ({ report }: { report: AdminReport }) {
  const upheld = report.status === "VALID";
  return (
    <Section
      title={
        <>
          {upheld ? <CircleCheck className="text-destructive" /> : <CircleX className="text-muted-foreground" />}
          {upheld ? "Upheld" : "Dismissed"}
        </>
      }
      description={`${report.resolved_by ?? "An admin"} · ${report.resolved_at ? formatDateTime(report.resolved_at) : ""}`}
    >
      {report.resolution_note ? (
        <p className="bg-page rounded-[14px] border p-3.5 text-[13px] whitespace-pre-line">{report.resolution_note}</p>
      ) : (
        <p className="text-muted-foreground text-[13px]">No note was left.</p>
      )}
    </Section>
  );
};

const SubjectCard = function ({ detail }: { detail: AdminReportDetail }) {
  const { report, context } = detail;

  if (report.kind === "THREAD") {
    const company = report.company;
    const counts = context.company_reports;
    return (
      <Section title="Reported company">
        {company ? (
          <>
            <div className="flex items-center gap-3">
              <InitialsAvatar name={company.name} />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/companies/${company.id}`}
                  className="hover:text-primary inline-flex items-center gap-1 truncate font-bold"
                >
                  {company.name} <ExternalLink className="size-3.5" />
                </Link>
                <p className="text-muted-foreground truncate text-xs">
                  {company.verified_domain ?? "No verified domain"}
                </p>
              </div>
              {company.suspended_at && (
                <StatusBadge
                  kind="custom"
                  style={{ label: "Suspended", box: "bg-danger-50 text-destructive", dot: "bg-current" }}
                />
              )}
            </div>
            {counts && (
              <FactRows
                rows={[
                  ["Reports on them", counts.OPEN + counts.VALID + counts.DISMISSED],
                  ["Upheld", counts.VALID],
                  ["Open now", counts.OPEN],
                ]}
              />
            )}
          </>
        ) : (
          <p className="text-muted-foreground text-[13px]">The company has been deleted.</p>
        )}
      </Section>
    );
  }

  const candidate = report.candidate;
  return (
    <Section title="Reported candidate">
      {candidate ? (
        <>
          <div className="flex items-center gap-3">
            <InitialsAvatar name={candidate.name ?? candidate.public_ref} />
            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/candidates/${candidate.public_ref}`}
                className="hover:text-primary inline-flex items-center gap-1 font-bold"
              >
                {candidate.name ?? candidate.public_ref} <ExternalLink className="size-3.5" />
              </Link>
              <p className="text-muted-foreground truncate text-xs">
                {candidate.public_ref}
                {candidate.headline ? ` · ${candidate.headline}` : ""}
              </p>
              <p className="text-muted-foreground truncate text-xs" title={candidate.email}>
                {candidate.email}
              </p>
            </div>
            <StatusBadge status={candidate.status} />
          </div>
          <FactRows
            rows={[
              [
                "Unlocked by",
                context.unlocks === null ? "–" : `${context.unlocks} compan${context.unlocks === 1 ? "y" : "ies"}`,
              ],
            ]}
          />
        </>
      ) : (
        <p className="text-muted-foreground text-[13px]">The candidate deleted their account.</p>
      )}
    </Section>
  );
};

const History = function ({ detail }: { detail: AdminReportDetail }) {
  const events = [detail.report, ...detail.related]
    .flatMap((entry) => [
      { key: `${entry.id}-filed`, at: entry.created_at, entry, kind: "filed" as const },
      ...(entry.resolved_at
        ? [{ key: `${entry.id}-done`, at: entry.resolved_at, entry, kind: "decided" as const }]
        : []),
    ])
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return (
    <Section
      title="History on this subject"
      description={`${1 + detail.related.length} report${detail.related.length ? "s" : ""}, newest first`}
    >
      <ol className="before:bg-line-2 relative grid gap-3.5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px">
        {events.map((event, index) => {
          const current = event.entry.id === detail.report.id;
          const decided = event.kind === "decided";
          const who = event.entry.reporter?.company?.name ?? event.entry.reporter?.name ?? "A deleted account";
          return (
            <motion.li
              key={event.key}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...SPRING, delay: 0.05 + Math.min(index, 8) * 0.04 }}
              className="relative flex gap-3"
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-[10px] ring-4 ring-white",
                  decided
                    ? event.entry.status === "VALID"
                      ? "bg-danger-50 text-destructive"
                      : "bg-line-2 text-ink-2"
                    : "bg-warn-50 text-warn",
                )}
              >
                {decided ? <Gavel className="size-3.5" /> : <Flag className="size-3.5" />}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-[13px] leading-snug break-words">
                  {decided ? (
                    <>
                      {event.entry.resolved_by ?? "An admin"} {event.entry.status === "VALID" ? "upheld" : "dismissed"}{" "}
                      it
                    </>
                  ) : current ? (
                    <>
                      <b>{who}</b> filed this report: {event.entry.reason_label}
                    </>
                  ) : (
                    <Link href={`/admin/reports/${event.entry.id}`} className="hover:text-primary">
                      <b>{who}</b> reported: {event.entry.reason_label}
                    </Link>
                  )}
                </p>
                <p className="text-subtle mt-0.5 text-[11px]">{formatDateTime(event.at)}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </Section>
  );
};

const Conversation = function ({ detail }: { detail: AdminReportDetail }) {
  const { report } = detail;
  return (
    <Section
      title={
        <>
          <MessagesSquare className="text-primary" /> The conversation
        </>
      }
      description={report.thread?.blocked_at ? "Locked: neither side can send." : "Shown because it was reported."}
    >
      {detail.messages.length === 0 ? (
        <p className="text-muted-foreground text-[13px]">No messages left in this conversation.</p>
      ) : (
        <ol className="bg-page grid max-h-[480px] grid-cols-[minmax(0,1fr)] gap-2 overflow-y-auto rounded-[14px] border p-3">
          {detail.messages.map((message) => {
            const company = message.side === "COMPANY";
            return (
              <li
                key={message.id}
                className={cn(
                  "max-w-[85%] rounded-[16px] px-3.5 py-2 text-[13px]",
                  company
                    ? "justify-self-start rounded-bl-[6px] border bg-white"
                    : "bg-primary justify-self-end rounded-br-[6px] text-white",
                )}
              >
                <p className={cn("text-[11px] font-semibold", company ? "text-subtle" : "text-white/75")}>
                  {company ? (message.sender ?? report.company?.name) : "Candidate"} · {formatDateTime(message.sent_at)}
                </p>
                <p className="whitespace-pre-line">{message.body}</p>
              </li>
            );
          })}
        </ol>
      )}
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
        <Skeleton className="h-44 rounded-[22px]" />
        <div className={DETAIL_GRID}>
          <Skeleton className="h-80 rounded-[18px]" />
          <Skeleton className="h-96 rounded-[18px]" />
        </div>
      </div>
    );
  }

  const { report, context } = detail;
  const open = report.status === "OPEN";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<ReportKindIcon kind={report.kind} className="size-14 rounded-[16px] [&_svg]:size-6" />}
        title={<ReportSubject report={report} />}
        badge={<StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />}
        sub={`${report.reason_label} · filed ${formatDateTime(report.created_at)}`}
        facts={[
          ["Kind", report.kind === "THREAD" ? "Conversation" : "CV"],
          [
            open ? "Waiting" : "Decided",
            open ? formatAge(report.created_at) : formatRelative(report.resolved_at ?? report.created_at),
          ],
          ["On this subject", `${1 + detail.related.length} report${detail.related.length ? "s" : ""}`],
          report.kind === "THREAD"
            ? [
                "Company reports",
                context.company_reports
                  ? String(
                      context.company_reports.OPEN + context.company_reports.VALID + context.company_reports.DISMISSED,
                    )
                  : "–",
              ]
            : [
                "Unlocked by",
                context.unlocks === null ? "–" : `${context.unlocks} compan${context.unlocks === 1 ? "y" : "ies"}`,
              ],
        ]}
      />

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <Section title="What they said" description={report.reason_label}>
            {report.details ? (
              <blockquote className="border-primary bg-page rounded-r-[14px] border-l-[3px] p-3.5 text-[13.5px] whitespace-pre-line">
                {report.details}
              </blockquote>
            ) : (
              <p className="text-muted-foreground text-[13px]">No details were added.</p>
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
                ["Filed", formatDateTime(report.created_at)],
              ]}
            />
          </Section>

          {report.kind === "THREAD" && <Conversation detail={detail} />}
          <History detail={detail} />
        </div>

        <div className={COLUMN}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={report.status}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING}
              className={COLUMN}
            >
              {open ? (
                canWrite(user, "reports") ? (
                  <Decision detail={detail} />
                ) : (
                  <Notice tone="brand">Your admin role can read reports but not decide them.</Notice>
                )
              ) : (
                <Decided report={report} />
              )}
            </motion.div>
          </AnimatePresence>
          <SubjectCard detail={detail} />
        </div>
      </div>
    </div>
  );
};
