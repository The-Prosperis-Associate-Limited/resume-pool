"use client";

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  MailWarning,
  RefreshCw,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Collapse } from "@/components/motion/motion-primitives";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime } from "@/lib/billing";
import { ONBOARDING_STEPS } from "@/lib/onboarding";
import { ageBadge, formatDay, formatWait, KIND_TONE, REVIEW_KIND_LABELS } from "@/lib/review";
import { cn } from "@/lib/utils";
import type { ReviewDetail } from "@/types/admin";

export const Block = function ({
  title,
  aside,
  children,
  className,
}: {
  title?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-line-2 border-b px-4 py-4 sm:px-5", className)}>
      {title && (
        <h4 className="text-subtle mb-3 flex items-center justify-between gap-2 text-[11px] font-bold tracking-[0.09em] uppercase">
          <span>{title}</span>
          {aside}
        </h4>
      )}
      {children}
    </div>
  );
};

type FlagTone = "danger" | "warn" | "info" | "violet";

const FLAG_TONES: Record<FlagTone, string> = {
  danger: "bg-danger-50 text-destructive",
  warn: "bg-warn-50 text-warn",
  info: "bg-info-50 text-info",
  violet: "bg-violet-50 text-violet",
};

const stepLabel = (step: string) => ONBOARDING_STEPS.find((entry) => entry.step === step)?.label ?? step;

const Flag = function ({
  tone,
  icon: Icon,
  children,
}: {
  tone: FlagTone;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] leading-snug", FLAG_TONES[tone])}>
      <Icon className="mt-px size-4 shrink-0" />
      <div className="min-w-0 [&_b]:font-bold">{children}</div>
    </div>
  );
};

export const ReviewFacts = function ({ detail }: { detail: ReviewDetail }) {
  const { profile, account, review, current_checks: checks, duplicates, previous_reviews: previous } = detail;
  const [showChecks, setShowChecks] = useState(false);
  const name =
    [profile.personal.first_name, profile.personal.last_name].filter(Boolean).join(" ") || profile.public_ref;
  const lastRejection = previous.find((entry) => entry.decision === "REJECTED");
  const lastApproval = previous.find((entry) => entry.decision === "APPROVED");

  return (
    <>
      <Block>
        <div className="flex items-center gap-3">
          <InitialsAvatar name={name} src={profile.personal.photo_url} size="lg" round />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{name}</p>
            <p className="text-muted-foreground truncate text-xs">
              {profile.public_ref} · joined {formatDay(account.joined_at)}
              {account.email_verified ? " · email verified" : ""}
            </p>
            <p className="text-muted-foreground truncate text-xs">{account.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {review ? (
                <>
                  <span
                    className={cn(
                      "bg-page rounded-full border px-2 py-0.5 text-[11px] font-bold",
                      KIND_TONE[review.kind],
                    )}
                  >
                    {REVIEW_KIND_LABELS[review.kind]}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                      ageBadge(review.waiting_hours),
                    )}
                  >
                    waiting {formatWait(review.waiting_hours)}
                  </span>
                </>
              ) : (
                <StatusBadge status={profile.status} />
              )}
            </div>
          </div>
        </div>

        {(checks.failures.length > 0 || duplicates.length > 0 || !account.email_verified || review?.kind !== "NEW") && (
          <div className="mt-4 grid gap-2">
            {checks.failures.map((failure, index) => (
              <Flag key={`failure-${index}`} tone="danger" icon={AlertTriangle}>
                <b>{stepLabel(failure.step)}.</b> {failure.message}
              </Flag>
            ))}
            {duplicates.map((entry) => (
              <Flag key={entry.profile_id} tone="warn" icon={Users}>
                <b>Possible duplicate.</b> Same {entry.matched_on.join(" and ")} as{" "}
                <Link
                  href={`/admin/candidates/${entry.public_ref}`}
                  className="font-bold underline-offset-2 hover:underline"
                >
                  {entry.public_ref}
                </Link>
                {entry.name ? ` (${entry.name})` : ""}, {entry.status.toLowerCase()}.
              </Flag>
            ))}
            {!account.email_verified && (
              <Flag tone="warn" icon={MailWarning}>
                <b>Email not verified.</b> They can't receive the decision by email until they verify it.
              </Flag>
            )}
            {review?.kind === "RESUBMISSION" && lastRejection && (
              <Flag tone="violet" icon={RefreshCw}>
                <b>Second look.</b> Sent back on {formatDay(lastRejection.decided_at)}
                {lastRejection.reasons?.[0] ? `: ${lastRejection.reasons[0].message}` : "."}
              </Flag>
            )}
            {(review?.kind === "CV_CHANGED" || review?.kind === "DETAILS_CHANGED") && (
              <Flag tone="info" icon={RefreshCw}>
                <b>{lastApproval ? `Was live since ${formatDay(lastApproval.decided_at)}.` : "Was live."}</b>{" "}
                {review.kind === "CV_CHANGED" ? "They replaced the CV" : "They changed their details"}, so it is back
                for review.
              </Flag>
            )}
          </div>
        )}
      </Block>

      <Block
        title="Submit checks"
        className="py-3"
        aside={
          <button
            type="button"
            onClick={() => setShowChecks((value) => !value)}
            aria-expanded={showChecks}
            className={cn(
              "flex items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-bold tracking-normal normal-case",
              checks.failures.length ? "text-destructive" : "text-success",
            )}
          >
            {checks.failures.length ? <AlertTriangle className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
            {checks.passed.length} passed{checks.failures.length ? `, ${checks.failures.length} failed` : ""}
            <ChevronDown className={cn("size-3.5 transition-transform", showChecks && "rotate-180")} />
          </button>
        }
      >
        <Collapse show={showChecks}>
          <ul className="grid gap-1.5 pt-1 text-[12.5px]">
            {checks.passed.map((check) => (
              <li key={check.key} className="text-ink-2 flex gap-2">
                <Check className="text-success mt-0.5 size-3.5 shrink-0" />
                <span>
                  {check.label} <span className="text-muted-foreground">· {check.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </Collapse>
      </Block>
    </>
  );
};

export const ReviewHistory = function ({ detail }: { detail: ReviewDetail }) {
  const events = [
    ...detail.previous_reviews.flatMap((entry) => [
      {
        at: entry.submitted_at,
        tone: "",
        title: `${REVIEW_KIND_LABELS[entry.kind]} submission`,
        note: null as string | null,
      },
      {
        at: entry.decided_at,
        tone: entry.decision === "APPROVED" ? "approved" : "rejected",
        title: `${entry.decision === "APPROVED" ? "Approved" : "Sent back"}${entry.reviewer ? ` by ${entry.reviewer}` : ""}`,
        note:
          [
            entry.reasons?.map((reason) => reason.message).join(" "),
            entry.internal_note && `Note: ${entry.internal_note}`,
          ]
            .filter(Boolean)
            .join(" · ") || null,
      },
    ]),
    ...detail.history.map((event) => ({
      at: event.at,
      tone: "",
      title: `${event.from.toLowerCase()} → ${event.to.toLowerCase()}${event.actor ? ` by ${event.actor}` : ""}`,
      note: event.reason,
    })),
    ...(detail.review
      ? [
          {
            at: detail.review.submitted_at,
            tone: "",
            title: `${REVIEW_KIND_LABELS[detail.review.kind]} submission`,
            note: "Waiting now",
          },
        ]
      : []),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  if (!events.length) return null;

  return (
    <Block title="History" className="border-b-0">
      <ol className="before:bg-line-2 relative grid gap-2 pl-4.5 text-[12.5px] before:absolute before:inset-y-1.5 before:left-1 before:w-0.5 before:rounded-full">
        {events.map((event, index) => (
          <li key={index} className="relative">
            <span
              className={cn(
                "absolute top-1 -left-4.5 size-2.5 rounded-full bg-white ring-2 ring-inset",
                event.tone === "approved"
                  ? "ring-success"
                  : event.tone === "rejected"
                    ? "ring-destructive"
                    : "ring-faint",
              )}
            />
            <b>{event.title}</b> <span className="text-muted-foreground text-xs">· {formatDateTime(event.at)}</span>
            {event.note && <p className="text-muted-foreground mt-0.5 text-xs">{event.note}</p>}
          </li>
        ))}
      </ol>
    </Block>
  );
};
