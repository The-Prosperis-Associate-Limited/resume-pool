"use client";

import { FileText, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { MessagingSurface } from "@/lib/messaging";
import type { AnyThread, CompanyThread } from "@/types/messaging";
import { MessagesWorkspace } from "./messages-workspace";

const COMPANY_SURFACE: MessagingSurface = {
  side: "COMPANY",
  basePath: "/dashboard/messages",
  prefix: API_ENDPOINTS.client.messages,
  listUrl: API_ENDPOINTS.client.messagesPage,
  threadUrl: API_ENDPOINTS.client.thread,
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
      return "This candidate has left Resume Pool, so the conversation is read-only.";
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
