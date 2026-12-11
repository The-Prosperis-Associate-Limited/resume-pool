"use client";

import {
  Activity,
  ArrowRight,
  Ban,
  Bookmark,
  CircleCheck,
  CircleX,
  Clock,
  EyeOff,
  FileCheck2,
  History,
  MessagesSquare,
  PauseCircle,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDate, formatDateTime } from "@/lib/billing";
import { formatCount, relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AdminCandidateDetail } from "@/types/admin-ops";
import type { CandidateProfileStatus } from "@/types/auth";
import type { APIResponse } from "@/types/response";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section } from "./list-controls";
import { DriverNotice } from "../driver-notice";
import { ReasonDialog } from "./reason-dialog";

const STATUS_WORD: Record<CandidateProfileStatus, string> = {
  UNSUBMITTED: "Not submitted",
  PENDING: "In review",
  LIVE: "Live",
  REJECTED: "Needs changes",
  PAUSED: "Paused",
  HIRED: "Hired",
  REMOVED: "Removed",
};

const STATUS_TONE: Partial<Record<CandidateProfileStatus, string>> = {
  LIVE: "bg-success-50 text-success",
  REJECTED: "bg-danger-50 text-destructive",
  REMOVED: "bg-danger-50 text-destructive",
  HIRED: "bg-violet-50 text-violet",
  PENDING: "bg-warn-50 text-warn",
};

const plural = (count: number, word: string, many = `${word}s`) => `${formatCount(count)} ${count === 1 ? word : many}`;

const ActivityCard = function ({ detail }: { detail: AdminCandidateDetail }) {
  const { activity } = detail;
  const labels = activity.weekly.map((week) => formatDate(week.week_start, false));
  return (
    <Section
      title={
        <>
          <Activity className="text-primary" /> Activity
        </>
      }
      description="Weekly, last 12 weeks"
    >
      <dl className="grid grid-cols-3 gap-2">
        {[
          ["In search results", activity.totals.appearances],
          ["Preview views", activity.totals.preview_views],
          ["Unlocks", activity.totals.unlocks],
        ].map(([label, value]) => (
          <div key={label} className="bg-page rounded-[14px] border p-3">
            <dt className="text-muted-foreground text-[11px] font-semibold">{label}</dt>
            <dd className="mt-1 text-lg leading-none font-extrabold tabular-nums">{formatCount(Number(value))}</dd>
          </div>
        ))}
      </dl>
      <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--chart-1)" /> Preview views
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--chart-4)" /> Unlocks
        </span>
        <span className="text-subtle ml-auto font-medium">Totals are all time</span>
      </div>
      <AreaChart
        height={200}
        labels={labels}
        series={[
          {
            name: "Preview views",
            color: "var(--chart-1)",
            values: activity.weekly.map((week) => week.preview_views),
          },
          { name: "Unlocks", color: "var(--chart-4)", values: activity.weekly.map((week) => week.unlocks) },
        ]}
        ariaLabel="Preview views and unlocks each week over the last 12 weeks"
      />
    </Section>
  );
};

const ReviewHistory = function ({ detail }: { detail: AdminCandidateDetail }) {
  if (!detail.reviews.length) return null;
  return (
    <Section
      title={
        <>
          <FileCheck2 className="text-primary" /> Reviews
        </>
      }
      description="Every decided review, newest first"
    >
      <ul className="grid gap-2.5">
        {detail.reviews.map((review) => {
          const approved = review.decision === "APPROVED";
          return (
            <li key={review.id} className="bg-page rounded-[14px] border p-3.5">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-[9px]",
                    approved ? "bg-success-50 text-success" : "bg-danger-50 text-destructive",
                  )}
                >
                  {approved ? <CircleCheck className="size-3.5" /> : <CircleX className="size-3.5" />}
                </span>
                <p className="min-w-0 flex-1 text-[13px]">
                  <b>{approved ? "Approved" : "Sent back"}</b>
                  <span className="text-muted-foreground">
                    {" "}
                    by {review.reviewer ?? "an admin"} · {formatDateTime(review.decided_at)}
                  </span>
                </p>
              </div>
              {!!review.reasons?.length && (
                <ul className="text-ink-2 mt-2.5 grid gap-1.5 pl-9.5 text-[12.5px]">
                  {review.reasons.map((reason, index) => (
                    <li
                      key={index}
                      className="before:bg-rose flex gap-2 before:mt-[7px] before:size-1.5 before:shrink-0 before:rounded-full"
                    >
                      {reason.message}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

const StatusHistory = function ({ detail }: { detail: AdminCandidateDetail }) {
  return (
    <Section
      title={
        <>
          <History className="text-primary" /> Status history
        </>
      }
      description="Every status change, newest first"
    >
      {detail.events.length === 0 ? (
        <p className="text-muted-foreground text-[13px]">No status changes yet.</p>
      ) : (
        <ol className="before:bg-line-2 relative grid gap-3.5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px">
          {detail.events.map((event, index) => (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...SPRING, delay: 0.05 + Math.min(index, 8) * 0.04 }}
              className="relative flex gap-3"
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-[10px] ring-4 ring-white",
                  STATUS_TONE[event.to] ?? "bg-line-2 text-ink-2",
                )}
              >
                <ArrowRight className="size-3.5" />
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-[13px] leading-snug">
                  {STATUS_WORD[event.from]} → <b>{STATUS_WORD[event.to]}</b>
                </p>
                {event.reason && (
                  <p className="text-muted-foreground mt-0.5 text-xs whitespace-pre-line">{event.reason}</p>
                )}
                <p className="text-subtle mt-0.5 text-[11px]">{formatDateTime(event.at)}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      )}
    </Section>
  );
};

const FreshnessCard = function ({ detail }: { detail: AdminCandidateDetail }) {
  const { candidate } = detail;
  if (candidate.status !== "LIVE" && candidate.status !== "HIRED") return null;

  return (
    <Section
      title={
        <>
          <Clock className="text-primary" /> Freshness
        </>
      }
    >
      {candidate.status === "HIRED" ? (
        <p className="text-[13px]">
          Hired
          {candidate.hired_through_cvplace === null
            ? ". They didn't say where."
            : candidate.hired_through_cvplace
              ? " through CVplace."
              : " somewhere else."}
        </p>
      ) : candidate.still_looking_asked_at ? (
        <Notice tone="warning">
          Asked {relativeTime(candidate.still_looking_asked_at)} if they&apos;re still looking. Paused automatically on{" "}
          {formatDate(candidate.pauses_at)} without an answer.
        </Notice>
      ) : (
        <p className="text-[13px]">
          Active {relativeTime(candidate.last_active_at)}. Next still-looking check{" "}
          <b>{formatDate(candidate.next_check_at)}</b> if they stay idle.
        </p>
      )}
    </Section>
  );
};

const EngagementCard = function ({ detail }: { detail: AdminCandidateDetail }) {
  const { engagement } = detail;
  const rows: [typeof Bookmark, string][] = [
    [
      Bookmark,
      engagement.shortlist_entries
        ? `On ${plural(engagement.shortlist_entries, "shortlist")} at ${plural(engagement.shortlisting_companies, "company", "companies")}`
        : "Not on any shortlist",
    ],
    [
      MessagesSquare,
      engagement.threads ? `${plural(engagement.threads, "conversation")} with companies` : "No conversations yet",
    ],
    [
      EyeOff,
      engagement.hidden_companies
        ? `Hidden from ${plural(engagement.hidden_companies, "company", "companies")}`
        : "Not hidden from any company",
    ],
  ];
  return (
    <Section title="Interest">
      <ul className="grid gap-2.5">
        {rows.map(([Icon, text]) => (
          <li key={text} className="flex items-center gap-2.5 text-[13px]">
            <span className="bg-brand-50 text-primary grid size-7 shrink-0 place-items-center rounded-[9px]">
              <Icon className="size-3.5" />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </Section>
  );
};

export const CandidateDetail = function ({ publicRef }: { publicRef: string }) {
  const { user } = useSession();
  const router = useRouter();
  const [dialog, setDialog] = useState<"PAUSE" | "REMOVE" | null>(null);
  const [erasing, setErasing] = useState(false);
  const { data, error } = useGetData<APIResponse<AdminCandidateDetail>>({
    url: API_ENDPOINTS.admin.candidate(publicRef),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;

  const moderate = useSubmitData<{ action: "PAUSE" | "REMOVE"; reason: string }>({
    url: API_ENDPOINTS.admin.moderateCandidate(publicRef),
    onSuccessMessage:
      dialog === "REMOVE"
        ? "Profile removed. The candidate has been told why."
        : "Profile paused. The candidate has been told why.",
    onSuccess: () => setDialog(null),
  });

  const erase = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.candidate(publicRef),
    method: "delete",
    getBody: (body) => ({ data: body }),
    skipRefetch: true,
    onSuccessMessage: "Account deleted. The candidate has been emailed.",
    onSuccess: () => router.replace("/admin/candidates"),
  });

  const back = <BackLink href="/admin/candidates" label="Candidates" />;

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

  const { candidate } = detail;
  const allowed = canWrite(user, "candidates");
  const removable = candidate.status !== "REMOVED" && candidate.status !== "UNSUBMITTED";
  const openReports = detail.reports.filter((report) => report.status === "OPEN").length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<InitialsAvatar name={candidate.name ?? candidate.email} src={candidate.photo_url} size="lg" round />}
        title={candidate.name ?? candidate.email}
        badge={<StatusBadge status={candidate.status} />}
        sub={[candidate.public_ref, candidate.headline, candidate.location].filter(Boolean).join(" · ")}
        facts={[
          ["Unlocked by", plural(detail.unlocks.total, "company", "companies")],
          ["Preview views", formatCount(detail.activity.totals.preview_views)],
          ["Live since", candidate.live_since ? formatDate(candidate.live_since) : "–"],
          ["Last active", relativeTime(candidate.last_active_at)],
        ]}
      />

      {openReports > 0 && (
        <Notice tone="danger" title={`${plural(openReports, "open report")} on this CV`}>
          Decide{" "}
          <Link
            href={`/admin/reports/${detail.reports.find((report) => report.status === "OPEN")?.id}`}
            className="font-semibold underline"
          >
            the report
          </Link>{" "}
          before pausing or removing from here, so the reporters are told.
        </Notice>
      )}

      {candidate.status !== "REMOVED" && (
        <DriverNotice
          publicRef={candidate.public_ref}
          driver={detail.driver}
          allowed={allowed}
          backTo="/admin/candidates"
        />
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <ActivityCard detail={detail} />
          <Section title="Details">
            <FactRows
              rows={[
                ["Email", candidate.email],
                ["Phone", candidate.phone_no ?? "–"],
                ["Location", candidate.location ?? "–"],
                ["Target roles", candidate.target_roles.join(", ") || "–"],
                ["Joined", formatDateTime(candidate.joined_at)],
                ["Submitted", formatDateTime(candidate.submitted_at)],
                ["CV", candidate.has_cv ? "Uploaded or built" : "None yet"],
              ]}
            />
          </Section>
          <ReviewHistory detail={detail} />
          <StatusHistory detail={detail} />
        </div>

        <div className={COLUMN}>
          {(candidate.status === "PENDING" || (allowed && candidate.status === "LIVE")) && (
            <Section title="Actions">
              <div className="grid gap-2">
                {candidate.status === "PENDING" && (
                  <Button asChild>
                    <Link href={`/admin/reviews/${candidate.id}`}>
                      <FileCheck2 /> Open in CV review
                    </Link>
                  </Button>
                )}
                {allowed && candidate.status === "LIVE" && (
                  <Button variant="secondary" onClick={() => setDialog("PAUSE")}>
                    <PauseCircle /> Pause profile
                  </Button>
                )}
              </div>
            </Section>
          )}

          <FreshnessCard detail={detail} />
          <EngagementCard detail={detail} />

          <Section title="Unlocked by" description={plural(detail.unlocks.total, "company", "companies") + " in all"}>
            {detail.unlocks.recent.length === 0 ? (
              <p className="text-muted-foreground text-[13px]">No company has unlocked this CV.</p>
            ) : (
              <ul className="grid">
                {detail.unlocks.recent.map((unlock) => (
                  <li key={`${unlock.company.id}-${unlock.unlocked_at}`}>
                    <Link
                      href={`/admin/companies/${unlock.company.id}`}
                      className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-[13px] transition-colors"
                    >
                      <InitialsAvatar name={unlock.company.name} size="xs" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{unlock.company.name}</span>
                      <span className="text-muted-foreground shrink-0 text-xs">{formatDate(unlock.unlocked_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {detail.reports.length > 0 && (
            <Section
              title={
                <>
                  <ShieldAlert className="text-rose" /> Reports
                </>
              }
            >
              <ul className="grid">
                {detail.reports.map((report) => (
                  <li key={report.id}>
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="hover:bg-page -mx-2 flex items-center justify-between gap-3 rounded-[10px] px-2 py-1.5 text-[13px] transition-colors"
                    >
                      <span className="min-w-0 truncate">
                        {report.reason_label}
                        {report.reporter?.company ? ` · ${report.reporter.company.name}` : ""}
                      </span>
                      <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {allowed && (
            <Section title="Danger zone" description="Each one emails the candidate" className="border-destructive/25">
              <div className="grid gap-2">
                {removable && (
                  <Button variant="destructive" onClick={() => setDialog("REMOVE")}>
                    <Ban /> Remove from pool
                  </Button>
                )}
                <Button variant="danger" onClick={() => setErasing(true)}>
                  <Trash2 /> Delete account
                </Button>
              </div>
            </Section>
          )}
        </div>
      </div>

      <ReasonDialog
        isOpen={!!dialog}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog === "REMOVE" ? "Remove this profile from the pool?" : "Pause this profile?"}
        description={
          dialog === "REMOVE"
            ? "Final. It leaves search for good and companies that unlocked it can no longer open the CV. The candidate is emailed your reason."
            : "It leaves search now. The candidate is emailed your reason and can unpause once it's fixed."
        }
        label="Reason the candidate will read"
        placeholder="e.g. Two clients couldn't reach you on the number listed. Update it, then unpause."
        confirmLabel={dialog === "REMOVE" ? "Remove profile" : "Pause profile"}
        destructive={dialog === "REMOVE"}
        isSubmitting={moderate.isPending}
        onConfirm={(reason) => dialog && moderate.mutate({ action: dialog, reason })}
      />

      <ReasonDialog
        isOpen={erasing}
        onOpenChange={setErasing}
        title={`Delete ${candidate.name ?? "this candidate"}'s account?`}
        description="For an erasure request that reached support. The profile, CV, photo, messages and sign-in are deleted for good, and the candidate is emailed. Only the reference and your reason are kept, in the deletions log."
        label="Reason for the log"
        placeholder="e.g. Asked by email on 30 Nov to delete everything; identity confirmed from the account address."
        confirmLabel="Delete account"
        destructive
        isSubmitting={erase.isPending}
        onConfirm={(reason) => erase.mutate({ reason })}
      />
    </div>
  );
};
