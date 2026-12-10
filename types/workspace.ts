import type { CandidateProfileStatus, CompanyRole } from "@/types/auth";
import type { CandidatePreview } from "@/types/candidate";
import type { PoolApiQuery } from "@/lib/pool";
import type { PoolCandidate, UnlockIdentity } from "@/types/pool";

export interface WorkspaceSummary {
  role: CompanyRole;
  shortlists: number;
  unlocked: number;
  unread_messages: number;
  unread_threads: number;
  saved_search_new: number;
}

export interface Shortlist {
  id: string;
  name: string;
  count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  contains?: boolean;
  unlocked?: number;
}

export interface ShortlistEntry {
  public_ref: string;
  added_at: string;
  added_by: string | null;
  unlocked: boolean;
  available: boolean;
  status: CandidateProfileStatus | null;
  preview: CandidatePreview | null;
  identity: UnlockIdentity | null;
}

export interface ShortlistPage {
  message: string;
  shortlist: Shortlist;
  data: ShortlistEntry[];
  total: number;
  page: number;
  totalPages: number;
}

export interface SavedSearch {
  id: string;
  name: string;
  query: PoolApiQuery;
  alerts_enabled: boolean;
  new_count: number;
  last_seen_at: string;
  created_at: string;
}

export interface TeamMember {
  user_id: string;
  name: string | null;
  email: string;
  photo_url: string | null;
  role: CompanyRole;
  joined_at: string;
  last_active_at: string | null;
  unlocks_30d: number;
  is_you: boolean;
}

export interface TeamInvite {
  id: string;
  email: string;
  invited_by: string | null;
  expires_at: string;
  sent_at: string;
}

export interface Team {
  can_manage: boolean;
  verified_domain: string | null;
  seats: { limit: number; used: number; members: number; pending: number };
  members: TeamMember[];
  invites: TeamInvite[];
}

export interface InviteLookup {
  email: string;
  company_name: string;
  invited_by: string | null;
  expires_at: string;
}

export type HireStatus = "PENDING" | "CONFIRMED" | "DECLINED" | "WITHDRAWN";

export interface HireView {
  status: HireStatus;
  role_title: string | null;
  marked_at: string;
  responded_at: string | null;
  marked_by: string | null;
}

export interface CandidateWorkspace {
  hire: HireView | null;
  thread_id: string | null;
  shortlists: { id: string; name: string }[];
}

export interface PendingHire {
  id: string;
  company_name: string;
  role_title: string | null;
  marked_at: string;
}

export type CvReportReason = "INACCURATE_CV" | "UNREACHABLE" | "NOT_LOOKING" | "OTHER";

export type ThreadReportReason = "SPAM" | "HARASSMENT" | "SCAM" | "OTHER";

export interface ReportResult {
  id: string;
  reason: string;
  reported_at: string;
  already_reported: boolean;
}

export type WorkspacePeriod = "today" | "week" | "month";

export type ActivityKind = "UNLOCK" | "SHORTLIST" | "HIRED" | "HIRE_MARKED" | "JOINED";

export interface WorkspaceActivity {
  kind: ActivityKind;
  at: string;
  actor: { name: string; is_you: boolean };
  candidate: { public_ref: string; title: string | null } | null;
  shortlist: { id: string; name: string } | null;
}

export interface WorkspaceHome {
  period: WorkspacePeriod;
  kpis: {
    unlocked: { value: number; previous: number; people: number };
    shortlisted: { value: number; total: number; folders: number };
    reply_rate: { value: number | null; started: number; answered: number };
    hired: { value: number; roles: string[] };
  };
  today_by_member: { user_id: string | null; name: string; is_you: boolean; count: number }[];
  unlocks_by_member: {
    days: string[];
    series: { user_id: string | null; name: string; is_you: boolean; data: number[]; total: number }[];
  };
  activity: WorkspaceActivity[];
}

export interface WorkspacePicks {
  based_on: string[];
  candidates: PoolCandidate[];
}

export interface CandidateNote {
  id: string;
  body: string;
  created_at: string;
  author: string | null;
  author_photo_url: string | null;
  is_mine: boolean;
  can_delete: boolean;
}
