"use client";

import { CalendarClock, FileText, Hash, LockOpen, MessagesSquare, Users } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { MessagingSurface } from "@/lib/messaging";
import { formatDate } from "@/lib/billing";
import type { AnyThread, CompanyThread, ThreadUnlock } from "@/types/messaging";
import { MessagesWorkspace } from "./messages-workspace";
import { DetailsFacts, DetailsHead, DetailsSection } from "./thread-details";

const COMPANY_SURFACE: MessagingSurface = {
  side: "COMPANY",
  basePath: "/dashboard/messages",
  prefix: API_ENDPOINTS.client.messages,
  listUrl: API_ENDPOINTS.client.messagesPage,
  threadUrl: API_ENDPOINTS.client.thread,
  unreadUrl: API_ENDPOINTS.client.messagesUnread,
  details: (thread, unlock) => <CandidateDetails thread={thread as CompanyThread} unlock={unlock} />,
  sendUrl: API_ENDPOINTS.client.threadMessages,
  extraKeys: [API_ENDPOINTS.client.workspaceSummary],
  counterpart: (thread) => {
    const { candidate } = thread as CompanyThread;
    return {
      name: candidate.name ?? candidate.public_ref,
      sub: [candidate.headline, candidate.public_ref].filter(Boolean).join(" · "),
      photoUrl: candidate.photo_url,
      kind: "person",
    };
  },
};

const CandidateDetails = function ({ thread, unlock }: { thread: CompanyThread; unlock: ThreadUnlock | null }) {
  const { candidate } = thread;
  const counterpart = COMPANY_SURFACE.counterpart(thread);

  return (
    <div className="pb-5">
      <DetailsHead
        counterpart={{ ...counterpart, sub: candidate.headline }}
        badge={<StatusBadge status={candidate.status} />}
      />
      <DetailsFacts
        facts={[
          { icon: Hash, label: "CV reference", value: candidate.public_ref },
          ...(unlock
            ? [
                {
                  icon: LockOpen,
                  label: "Unlocked",
                  value: `${formatDate(unlock.unlocked_at)}${unlock.unlocked_by ? ` by ${unlock.unlocked_by}` : ""}`,
                },
              ]
            : []),
          { icon: CalendarClock, label: "Conversation started", value: formatDate(thread.started_at) },
        ]}
      />
      <DetailsSection>
        <Button asChild className="w-full">
          <Link href={`/dashboard/unlocked/${candidate.public_ref}`}>
            <FileText /> Open CV and contact details
          </Link>
        </Button>
        <p className="text-muted-foreground flex gap-2 px-1 pt-1 text-xs">
          <Users className="mt-px size-3.5 shrink-0" /> Everyone on your team sees this conversation and can reply.
        </p>
      </DetailsSection>
    </div>
  );
};

const firstName = (thread: CompanyThread) => thread.candidate.name?.split(" ")[0] ?? "the candidate";

const closedNotice = (raw: AnyThread) => {
  const thread = raw as CompanyThread;
  switch (thread.state.reason) {
    case "AWAITING_REPLY":
      return `You've sent a few messages without a reply. You can write again once ${firstName(thread)} answers.`;
    case "PLAN_ENDED":
      return (
        <>
          Your plan has ended, so this conversation is read-only.{" "}
          <Link href="/dashboard/billing" className="text-primary font-semibold hover:underline">
            Renew your plan
          </Link>{" "}
          to message again.
        </>
      );
    case "BLOCKED":
      return `${firstName(thread)} isn't accepting messages from your company.`;
    case "CANDIDATE_UNAVAILABLE":
      return "This candidate has left CVplace, so the conversation is read-only.";
    default:
      return null;
  }
};

export const CompanyMessages = function ({ threadId }: { threadId: string | null }) {
  return (
    <MessagesWorkspace
      surface={COMPANY_SURFACE}
      threadId={threadId}
      title="Messages"
      lead="Conversations with candidates your company has unlocked. Everyone on your team sees them."
      idle={{
        title: "Pick a conversation",
        description: "Or open an unlocked CV and message the candidate. Their phone and email are on the CV too.",
        safety:
          "Keep it about the role. Candidates can block a company or report a conversation, and our team reads every report.",
      }}
      emptyList={
        <EmptyState
          icon={MessagesSquare}
          title="No conversations yet"
          description="Unlock a CV, then message the candidate from it."
          className="border-none px-3 py-10"
          action={
            <Button asChild variant="outline" size="sm" className="rounded-lg">
              <Link href="/dashboard/unlocked">Unlocked CVs</Link>
            </Button>
          }
        />
      }
      actions={(thread) => (
        <Button asChild variant="outline" size="sm" className="rounded-lg">
          <Link href={`/dashboard/unlocked/${(thread as CompanyThread).candidate.public_ref}`}>
            <FileText /> <span className="hidden sm:inline">View CV</span>
          </Link>
        </Button>
      )}
      closedNotice={closedNotice}
    />
  );
};
