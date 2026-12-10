"use client";

import { BadgeCheck, Ban, CalendarClock, Flag, LockOpen, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { ReportDialog } from "@/components/workspace/report-dialog";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { MessagingSurface } from "@/lib/messaging";
import { formatDate } from "@/lib/billing";
import type { AnyThread, CandidateThread, ThreadUnlock } from "@/types/messaging";
import { MessagesWorkspace } from "./messages-workspace";
import { DetailsFacts, DetailsHead, DetailsSection, SafetyNote } from "./thread-details";

const CANDIDATE_SURFACE: MessagingSurface = {
  side: "CANDIDATE",
  basePath: "/candidate/messages",
  prefix: API_ENDPOINTS.candidate.messages,
  listUrl: API_ENDPOINTS.candidate.messagesPage,
  threadUrl: API_ENDPOINTS.candidate.thread,
  unreadUrl: API_ENDPOINTS.candidate.messagesUnread,
  details: (thread, unlock) => <CompanyDetails thread={thread as CandidateThread} unlock={unlock} />,
  sendUrl: API_ENDPOINTS.candidate.threadMessages,
  counterpart: (thread) => {
    const { company } = thread as CandidateThread;
    return {
      name: company.name,
      sub: company.domain ? `Verified · ${company.domain}` : null,
      photoUrl: null,
      kind: "company",
    };
  },
};

const THREAD_REPORT_REASONS = [
  { value: "SPAM", label: "Spam or unrelated", hint: "Bulk messages, or nothing to do with a job." },
  { value: "HARASSMENT", label: "Harassment", hint: "Rude, threatening or inappropriate messages." },
  { value: "SCAM", label: "A scam", hint: "Asking for money, bank details or anything suspicious." },
  { value: "OTHER", label: "Something else", hint: "Tell us what happened." },
];

const ThreadActions = function ({ thread, stacked }: { thread: CandidateThread; stacked?: boolean }) {
  const [blocking, setBlocking] = useState(false);
  const [reporting, setReporting] = useState(false);
  const block = useSubmitData<void>({
    url: thread.blocked
      ? API_ENDPOINTS.candidate.unblockThread(thread.id)
      : API_ENDPOINTS.candidate.blockThread(thread.id),
    onSuccessMessage: thread.blocked ? `${thread.company.name} unblocked` : `${thread.company.name} blocked`,
    onSuccess: () => setBlocking(false),
  });

  return (
    <>
      {stacked ? (
        <>
          <Button variant="outline" className="w-full" onClick={() => setReporting(true)}>
            <Flag /> Report this conversation
          </Button>
          <Button
            variant={thread.blocked ? "outline" : "destructive"}
            className="w-full"
            onClick={() => setBlocking(true)}
          >
            <Ban /> {thread.blocked ? "Unblock" : "Block"} {thread.company.name}
          </Button>
        </>
      ) : (
        <>
          <Button variant="ghost" size="sm" onClick={() => setReporting(true)}>
            <Flag /> <span className="hidden sm:inline">Report</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setBlocking(true)}>
            <Ban /> <span className="hidden sm:inline">{thread.blocked ? "Unblock" : "Block"}</span>
          </Button>
        </>
      )}
      <ConfirmDialog
        isOpen={blocking}
        onOpenChange={setBlocking}
        title={thread.blocked ? `Unblock ${thread.company.name}?` : `Block ${thread.company.name}?`}
        description={
          thread.blocked
            ? "They'll be able to message you again in this conversation."
            : "They won't be able to message you, and they'll see that you're not accepting messages. They keep the CV they unlocked."
        }
        confirmLabel={thread.blocked ? "Unblock" : "Block"}
        confirmVariant={thread.blocked ? "default" : "destructive"}
        icon={Ban}
        tone={thread.blocked ? "brand" : "danger"}
        onConfirm={() => block.mutate()}
        isLoading={block.isPending}
      />
      <ReportDialog
        isOpen={reporting}
        onOpenChange={setReporting}
        title="Report this conversation"
        description={`Our team will read the conversation. ${thread.company.name} isn't told you reported it.`}
        reasons={THREAD_REPORT_REASONS}
        url={API_ENDPOINTS.candidate.reportThread(thread.id)}
      />
    </>
  );
};

const CompanyDetails = function ({ thread, unlock }: { thread: CandidateThread; unlock: ThreadUnlock | null }) {
  const counterpart = CANDIDATE_SURFACE.counterpart(thread);

  return (
    <div className="pb-5">
      <DetailsHead
        counterpart={{ ...counterpart, sub: null }}
        badge={
          thread.company.domain ? (
            <span className="bg-brand-50 text-brand-700 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold">
              <BadgeCheck className="size-3.5" /> Verified · {thread.company.domain}
            </span>
          ) : null
        }
      />
      <DetailsFacts
        facts={[
          ...(unlock ? [{ icon: LockOpen, label: "Unlocked your CV", value: formatDate(unlock.unlocked_at) }] : []),
          { icon: CalendarClock, label: "Conversation started", value: formatDate(thread.started_at) },
        ]}
      />
      <SafetyNote>
        CVplace never asks you to pay for a job. Don&apos;t send money, bank details or ID numbers in messages. If a
        company asks, report the conversation.
      </SafetyNote>
      <DetailsSection>
        <ThreadActions thread={thread} stacked />
        <Button asChild variant="ghost" className="w-full">
          <Link href="/candidate/unlocks">Everyone who unlocked you</Link>
        </Button>
      </DetailsSection>
    </div>
  );
};

const closedNotice = (raw: AnyThread) => {
  const thread = raw as CandidateThread;
  switch (thread.state.reason) {
    case "BLOCKED":
      return `You blocked ${thread.company.name}. Unblock them to carry on the conversation.`;
    case "PLAN_ENDED":
      return `${thread.company.name}'s plan has ended, so this conversation is read-only for now.`;
    case "CANDIDATE_UNAVAILABLE":
      return "Your profile has been removed, so this conversation is read-only.";
    default:
      return null;
  }
};

export const CandidateMessages = function ({ threadId }: { threadId: string | null }) {
  return (
    <MessagesWorkspace
      surface={CANDIDATE_SURFACE}
      threadId={threadId}
      title="Messages"
      lead="Companies that unlocked your CV can message you here. Only they can start a conversation."
      idle={{
        title: "Pick a conversation",
        description: "You can reply, block a company or report a conversation at any time.",
        safety: "CVplace never asks you to pay for a job. Report any company that asks for money or bank details.",
      }}
      emptyList={
        <EmptyState
          icon={MessagesSquare}
          title="No messages yet"
          description="When a company unlocks your CV and writes to you, it'll appear here and we'll email you."
          className="border-none px-3 py-10"
        />
      }
      actions={(thread) => <ThreadActions thread={thread as CandidateThread} />}
      closedNotice={closedNotice}
    />
  );
};
