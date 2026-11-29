"use client";

import { Ban, Flag, MessagesSquare } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { ReportDialog } from "@/components/workspace/report-dialog";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { MessagingSurface } from "@/lib/messaging";
import type { AnyThread, CandidateThread } from "@/types/messaging";
import { MessagesWorkspace } from "./messages-workspace";

const CANDIDATE_SURFACE: MessagingSurface = {
  side: "CANDIDATE",
  basePath: "/candidate/messages",
  prefix: API_ENDPOINTS.candidate.messages,
  listUrl: API_ENDPOINTS.candidate.messagesPage,
  threadUrl: API_ENDPOINTS.candidate.thread,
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

const ThreadActions = function ({ thread }: { thread: CandidateThread }) {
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
      <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setReporting(true)}>
        <Flag /> <span className="hidden sm:inline">Report</span>
      </Button>
      <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setBlocking(true)}>
        <Ban /> <span className="hidden sm:inline">{thread.blocked ? "Unblock" : "Block"}</span>
      </Button>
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
        iconClassName={thread.blocked ? "text-primary" : "text-destructive"}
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
