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
}

export interface ActivityDay {
  day: string;
  appearances: number;
  preview_views: number;
}

export interface StrengthItem {
  key: string;
  label: string;
  gain: number;
  done: boolean;
}

export interface CandidateDashboard {
  status: CandidateProfileStatus;
  public_ref: string;
  live_since: string | null;
  stats: {
    appearances: WeeklyStat;
    preview_views: WeeklyStat;
    unlocks: { total: number; last_7_days: number };
    shortlisted: { entries: number; companies: number };
  };
  activity: ActivityDay[];
  recent_unlocks: CompanyUnlock[];
  strength: { percent: number; items: StrengthItem[] };
  hidden_companies: string[];
  still_looking: { asked_at: string; pauses_at: string } | null;
}

export interface UnlocksPage {
  data: CompanyUnlock[];
  total: number;
  page: number;
  totalPages: number;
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
}
