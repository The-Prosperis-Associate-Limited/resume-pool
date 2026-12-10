import type { CandidateProfileStatus } from "@/types/auth";

export type MessageSide = "COMPANY" | "CANDIDATE";

export type ThreadClosedReason = "BLOCKED" | "PLAN_ENDED" | "CANDIDATE_UNAVAILABLE" | "AWAITING_REPLY";

export interface ThreadState {
  can_send: boolean;
  reason: ThreadClosedReason | null;
}

interface ThreadBase {
  id: string;
  last_message: string | null;
  last_message_at: string | null;
  last_side: MessageSide | null;
  unread: number;
  blocked: boolean;
  state: ThreadState;
  started_at: string;
}

export interface CompanyThread extends ThreadBase {
  candidate: {
    public_ref: string;
    name: string | null;
    photo_url: string | null;
    headline: string | null;
    status: CandidateProfileStatus;
  };
}

export interface CandidateThread extends ThreadBase {
  company: { name: string; domain: string | null };
}

export type AnyThread = CompanyThread | CandidateThread;

export interface ChatMessage {
  id: string;
  body: string;
  side: MessageSide;
  mine: boolean;
  sender_name: string | null;
  sent_at: string;
}

export interface ThreadUnlock {
  unlocked_at: string;
  unlocked_by?: string | null;
}

export interface ThreadPage<T extends AnyThread> {
  thread: T;
  unlock: ThreadUnlock | null;
  messages: ChatMessage[];
  has_more: boolean;
}

export interface UnreadCount {
  unread: number;
  threads: number;
}
