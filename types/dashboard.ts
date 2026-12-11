import type { CandidateProfileStatus } from "@/types/auth";

export interface WeeklyStat {
  total: number;
  last_7_days: number;
  previous_7_days: number;
}

export interface CompanyUnlock {
  company: { name: string; domain: string | null };
  unlocked_at: string;
  shortlisted: boolean;
  thread_id: string | null;
  viewed_cv: boolean;
}

export interface ActivityDay {
  day: string;
  appearances: number;
  preview_views: number;
  unlocks: number;
  shortlists: number;
}

export interface StrengthItem {
  key: string;
  label: string;
  gain: number;
  done: boolean;
}

export interface CandidateDashboard {
  status: CandidateProfileStatus;
  hired_visible: boolean;
  public_ref: string;
  live_since: string | null;
  updated_at: string;
  stats: {
    appearances: WeeklyStat;
    preview_views: WeeklyStat;
    unlocks: { total: number; last_7_days: number };
    shortlisted: { entries: number; companies: number };
  };
  activity: ActivityDay[];
  funnel: {
    days: number;
    appeared: number;
    previewed: number;
    shortlisted: number;
    unlocked: number;
    pool_shortlist_rate: number | null;
  };
  heatmap: { days: number; views: number[][] };
  search_terms: { days: number; terms: { term: string; appearances: number }[] };
  rank: { top_percent: number; state: string; cohort: number } | null;
  recent_unlocks: CompanyUnlock[];
  strength: { percent: number; items: StrengthItem[] };
  hidden_companies: string[];
  still_looking: { asked_at: string; pauses_at: string } | null;
  next_check_at: string | null;
}

export type UnlockFilter = "ALL" | "MESSAGED" | "SHORTLISTED" | "WAITING";

export interface UnlocksPage {
  data: CompanyUnlock[];
  total: number;
  page: number;
  totalPages: number;
  counts: Record<UnlockFilter, number>;
  summary: { total: number; last_30_days: number; viewed_cv: number; shortlisted: number; messaged: number };
  weekly: { week_start: string; unlocks: number }[];
}

export interface AppNotification {
  id: string;
  type: string;
  title: string | null;
  message: string;
  status: "UNREAD" | "READ";
  actionUrl: string | null;
  actionLabel: string | null;
  createdAt: string;
}

export interface NotificationsPage {
  data: AppNotification[];
  total: number;
  page: number;
  totalPages: number;
  unread: number;
  by_type: Partial<Record<NotificationType, { total: number; unread: number }>>;
}

export type NotificationType =
  "ACCOUNT" | "ANNOUNCEMENT" | "PROFILE" | "BILLING" | "UNLOCK" | "MESSAGE" | "HIRE" | "TEAM" | "REPORT" | "ABUSE";
