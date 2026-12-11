import type { AccountStatus, AdminArea, AdminRole, CandidateProfileStatus, CompanyRole } from "./auth";
import type { BillingPeriod, PlanCode, SubscriptionStatus } from "./billing";

export type ReportStatus = "OPEN" | "VALID" | "DISMISSED";
export type ReportKind = "CV" | "THREAD";
export type ReportAction = "PAUSE" | "REMOVE" | "LOCK_THREAD" | "NONE";

export interface CompanyRef {
  id: string;
  name: string;
  verified_domain?: string | null;
  suspended_at?: string | null;
}

export interface AdminReport {
  id: string;
  kind: ReportKind;
  reason: string;
  reason_label: string;
  details: string | null;
  status: ReportStatus;
  created_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
  resolution_note: string | null;
  reporter: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    company: { id: string; name: string } | null;
  } | null;
  candidate: {
    id: string;
    public_ref: string;
    name: string | null;
    email: string;
    status: CandidateProfileStatus;
    headline: string | null;
  } | null;
  company: CompanyRef | null;
  thread: { id: string; blocked_at: string | null } | null;
  subject_reports?: number;
}

export type ReportCounts = Record<ReportStatus, number>;

export interface AdminReportSummary {
  counts: Record<ReportKind, ReportCounts>;
  oldest_open_at: string | null;
  open_by_reason: { reason: string; label: string; count: number }[];
  weekly: { week_start: string; cv: number; thread: number }[];
  decided: { days: number; upheld: number; dismissed: number; median_hours: number | null };
}

export interface AdminReportDetail {
  context: { unlocks: number | null; company_reports: ReportCounts | null };
  report: AdminReport;
  related: AdminReport[];
  messages: { id: string; side: "COMPANY" | "CANDIDATE"; body: string; sent_at: string; sender: string | null }[];
}

export type AbuseRule = "UNLOCK_BURST" | "DOWNLOAD_BURST" | "MESSAGE_BURST" | "ALLOWANCE_STREAK";
export type AbuseFlagStatus = "OPEN" | "DISMISSED" | "ACTIONED";

export interface AbuseFlag {
  id: string;
  rule: AbuseRule;
  label: string;
  description: string;
  day: string;
  observed: number;
  threshold: number;
  status: AbuseFlagStatus;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  review_note: string | null;
  company: CompanyRef;
  company_flags?: number;
}

export interface AbuseSummary {
  counts: Record<AbuseFlagStatus, number>;
  rules: {
    rule: AbuseRule;
    label: string;
    description: string;
    open: number;
    by_status: Record<AbuseFlagStatus, number>;
  }[];
  weekly: ({ week_start: string } & Record<AbuseRule, number>)[];
  recent: { days: number; companies_flagged: number; actioned: number; dismissed: number };
  suspended_companies: number;
  repeat: {
    days: number;
    companies: { id: string; name: string; suspended_at: string | null; flags: number; last_at: string }[];
  };
}

export type AdminCompanyShow =
  "all" | "on_plan" | "ending" | "no_plan" | "lapsed" | "never_paid" | "unverified" | "suspended";
export type AdminCompanySort = "newest" | "unlocks" | "name";
export type CompanyRenewal = "QUEUED" | "AWAITING_PAYMENT" | "PAYMENT_REVIEW";

export interface AdminCompany {
  id: string;
  name: string;
  verified_at: string | null;
  verified_email: string | null;
  verified_domain: string | null;
  suspended_at: string | null;
  suspended_reason: string | null;
  suspended_by: string | null;
  created_at: string;
  members: number;
  unlocks: number;
  open_flags: number;
  current_plan: {
    reference: string;
    plan_name: string;
    seats: number;
    daily_unlocks: number;
    starts_at: string | null;
    ends_at: string | null;
  } | null;
}

export interface AdminCompanyItem extends AdminCompany {
  renewal: CompanyRenewal | null;
  unlocks_30d: number;
  seats_used: number;
  last_active: string | null;
}

export interface AdminCompanySummary {
  counts: Record<Exclude<AdminCompanyShow, "all">, number> & { total: number };
  recent_days: number;
  ending_days: number;
  paid_30d: number;
  plan_mix: { plan_name: string; daily_unlocks: number; companies: number }[];
  ending_soon: {
    reference: string;
    plan_name: string;
    ends_at: string;
    company: { id: string; name: string };
    renewal: CompanyRenewal | null;
  }[];
  top_unlockers: { id: string; name: string; verified: boolean; unlocks: number }[];
  weekly: { week_start: string; joined: number; first_paid: number }[];
}

export interface AdminCompanyDetail {
  company: AdminCompany;
  plan: {
    reference: string;
    plan_name: string;
    seats: number;
    daily_unlocks: number;
    starts_at: string | null;
    ends_at: string | null;
  } | null;
  members: {
    id: string;
    name: string | null;
    email: string;
    phone_no: string | null;
    role: CompanyRole;
    account_status: AccountStatus;
    last_login: string;
    joined_at: string;
    unlocks_12w: number;
  }[];
  seats_used: number;
  pending_invites: number;
  queued: { reference: string; plan_name: string; starts_at: string; ends_at: string } | null;
  totals: {
    unlocks: number;
    downloads: number;
    shortlists: number;
    saved_searches: number;
    conversations: number;
    hires: number;
    notes: number;
    paid: number;
  };
  weekly: { week_start: string; unlocks: number; downloads: number }[];
  usage: {
    unlocks_today: number;
    unlocks_week: number;
    downloads_week: number;
    messages_week: number;
    daily_allowance: number | null;
  };
  subscriptions: {
    reference: string;
    status: SubscriptionStatus;
    plan_name: string;
    amount: number;
    starts_at: string | null;
    ends_at: string | null;
    created_at: string;
  }[];
  flags: AbuseFlag[];
  reports: AdminReport[];
}

export interface AdminCandidateItem {
  public_ref: string;
  name: string | null;
  email: string;
  photo_url: string | null;
  account_status: AccountStatus;
  status: CandidateProfileStatus;
  headline: string | null;
  location: string | null;
  unlocks: number;
  views_30d: number;
  open_reports: number;
  still_looking_asked: boolean;
  submitted_at: string | null;
  live_since: string | null;
  last_active_at: string;
  joined_at: string;
}

export type AdminCandidateSort = "newest" | "active" | "unlocks";

export interface AdminCandidateSummary {
  counts: Record<CandidateProfileStatus, number>;
  weekly: { week_start: string; joined: number; went_live: number }[];
  live_by_state: { state: string | null; count: number }[];
  freshness: { awaiting_answer: number; idle_due: number; idle_days: number; answer_days: number };
  hired_through_cvplace: number;
}

export interface AdminCandidateDetail {
  candidate: {
    id: string;
    public_ref: string;
    status: CandidateProfileStatus;
    name: string | null;
    email: string;
    phone_no: string | null;
    photo_url: string | null;
    headline: string | null;
    target_roles: string[];
    location: string | null;
    joined_at: string;
    submitted_at: string | null;
    live_since: string | null;
    last_active_at: string;
    has_cv: boolean;
    still_looking_asked_at: string | null;
    pauses_at: string | null;
    next_check_at: string | null;
    hired_through_cvplace: boolean | null;
  };
  activity: {
    totals: { appearances: number; preview_views: number; unlocks: number };
    weekly: { week_start: string; appearances: number; preview_views: number; unlocks: number }[];
  };
  engagement: { shortlist_entries: number; shortlisting_companies: number; threads: number; hidden_companies: number };
  driver: { detected: boolean; matched: string[]; offered_at: string | null; declined_at: string | null };
  events: { id: string; from: CandidateProfileStatus; to: CandidateProfileStatus; reason: string | null; at: string }[];
  reviews: {
    id: string;
    kind: string;
    decision: "APPROVED" | "REJECTED" | null;
    decided_at: string | null;
    reviewer: string | null;
    reasons?: { field?: string; message: string }[] | null;
  }[];
  unlocks: { total: number; recent: { company: CompanyRef; unlocked_at: string }[] };
  reports: AdminReport[];
}

export interface AdminClientItem {
  id: string;
  name: string | null;
  email: string;
  phone_no: string | null;
  account_status: AccountStatus;
  email_verified: boolean;
  sign_in: "PASSWORD" | "GOOGLE";
  last_login: string;
  joined_at: string;
  company_role: CompanyRole;
  company: {
    id: string;
    name: string;
    verified_at: string | null;
    suspended_at: string | null;
    plan: { name: string; code: PlanCode } | null;
  } | null;
  unlocks: number;
  unlocks_30d: number;
}

export type AdminClientShow = "all" | "active" | "idle" | "unverified" | "no_company" | "suspended";
export type AdminClientSort = "newest" | "last_in" | "unlocks";

export interface AdminClientSummary {
  counts: {
    total: number;
    owners: number;
    members: number;
    active: number;
    active_week: number;
    idle: number;
    unverified: number;
    no_company: number;
    google: number;
    suspended: number;
  };
  active_days: number;
  weekly: { week_start: string; joined: number }[];
  top_unlockers: {
    id: string;
    name: string | null;
    email: string;
    company: { id: string; name: string } | null;
    unlocks: number;
  }[];
}

export interface AdminClientDetail {
  client: Omit<AdminClientItem, "company" | "unlocks" | "unlocks_30d">;
  company: {
    id: string;
    name: string;
    verified_at: string | null;
    verified_domain: string | null;
    suspended_at: string | null;
    members: number;
    plan: { subscription_id: string; name: string; code: PlanCode; ends_at: string | null } | null;
  } | null;
  totals: { unlocks: number; saved_searches: number; shortlisted: number; messages: number; notes: number };
  weekly: { week_start: string; unlocks: number }[];
  recent_unlocks: { id: string; at: string; candidate: { public_ref: string; headline: string | null } | null }[];
}

export interface AdminPlan {
  code: PlanCode;
  name: string;
  seats: number;
  daily_unlocks: number;
  price: number | null;
  daily_price: number | null;
  weekly_price: number | null;
  discount_percent: number;
  trial_days: number;
  trial_unlocks: number;
  is_active: boolean;
  active_subscriptions: number;
  updated_at: string;
}

export type PlanChangeField =
  | "name"
  | "price_minor"
  | "daily_price_minor"
  | "weekly_price_minor"
  | "discount_bp"
  | "seats"
  | "daily_unlocks"
  | "trial_days"
  | "trial_unlocks"
  | "is_active";

export interface AdminPlansSummary {
  recent_days: number;
  counts: { plans: number; on_sale: number; live: number };
  paid_30d: number;
  plans: {
    code: PlanCode;
    name: string;
    live: number;
    live_by_term: { term: BillingPeriod; count: number }[];
    paid_30d: { count: number; amount: number };
    unlocks_30d: number;
    allowance_used: number | null;
    prices: { term: BillingPeriod; price: number | null }[];
  }[];
  weekly: { week_start: string; by_plan: Record<PlanCode, number> }[];
  changes: {
    id: string;
    plan: string;
    code: PlanCode;
    changes: Partial<Record<PlanChangeField, [string | number | boolean | null, string | number | boolean | null]>>;
    by: string | null;
    at: string;
  }[];
}

export interface AdminTeamMember {
  id: string;
  name: string | null;
  email: string;
  photo_url: string | null;
  role: AdminRole;
  account_status: AccountStatus;
  must_change_password: boolean;
  last_active_at: string;
  invited_by: string | null;
  joined_at: string;
}

export interface AdminWorkload {
  reviews: number;
  payments: number;
  reports: number;
  flags: number;
  adjustments: number;
  erasures: number;
}

export type AdminTeamShow = "all" | "active" | "invited" | "suspended";

export interface AdminTeamItem extends AdminTeamMember {
  work_30d: AdminWorkload;
}

export interface AdminTeamWeek {
  week_start: string;
  reviews: number;
  billing: number;
  cases: number;
}

export interface AdminTeamSummary {
  counts: {
    total: number;
    active: number;
    invited: number;
    suspended: number;
    active_week: number;
    roles: Record<AdminRole, number>;
  };
  access: Record<AdminRole, AdminArea[]>;
  work_days: number;
  work_30d: AdminWorkload;
  weekly: AdminTeamWeek[];
}

export interface AdminTeamDetail {
  member: AdminTeamMember;
  write_areas: AdminArea[];
  is_you: boolean;
  work_days: number;
  work_30d: AdminWorkload;
  work_all: AdminWorkload;
  weekly: AdminTeamWeek[];
  activity: AdminActivityEntry[];
}

export interface AdminInsights {
  pool: {
    live: number;
    by_status: Partial<Record<CandidateProfileStatus, number>>;
    by_role: { label: string; count: number }[];
    by_location: { label: string; count: number }[];
  };
  unlocks: { last_30_days: number; series: { day: string; unlocks: number }[] };
  revenue: { currency: string; series: RevenueMonth[]; this_month: RevenueMonth };
  review: { decided_last_30_days: number; median_hours: number | null; p90_hours: number | null };
  clients: {
    companies: number;
    verified: number;
    suspended: number;
    active_plans: { plan_name: string; count: number }[];
  };
}

export interface RevenueMonth {
  month: string;
  confirmed: number;
  refunded: number;
  net: number;
}

export interface AdminCounts {
  reviews_waiting: number;
  reviews_overdue: number;
  reports_open: number;
  payments_pending: number;
  abuse_open: number;
  review_turnaround: { median_hours: number | null; decided: number; days: number; target_hours: number };
}

export interface AdminSearchResult {
  candidates: { public_ref: string; name: string | null; headline: string | null; status: CandidateProfileStatus }[];
  companies: { id: string; name: string; verified: boolean; suspended: boolean }[];
  subscriptions: { reference: string; company_name: string; status: SubscriptionStatus }[];
}

export interface AccountErasureItem {
  id: string;
  role: "CANDIDATE" | "CLIENT";
  source: "SELF" | "ADMIN";
  public_ref: string | null;
  company_name: string | null;
  reason: string | null;
  driver: boolean;
  actor: { name: string | null; email: string } | null;
  erased_at: string;
}

export type ErasureShow = "all" | "self" | "admin" | "drivers";

export interface ErasureSummary {
  counts: {
    total: number;
    candidates: number;
    clients: number;
    self: number;
    admin: number;
    drivers: number;
    recent: number;
  };
  recent_days: number;
  actor_days: number;
  weekly: { week_start: string; candidates: number; clients: number }[];
  actors: { id: string; name: string | null; email: string; count: number }[];
}

export type OverviewPeriod = "7d" | "30d" | "90d";

export type AdminActivityKind =
  | "APPROVED"
  | "REJECTED"
  | "PAYMENT_CONFIRMED"
  | "PAYMENT_RETURNED"
  | "REPORT_UPHELD"
  | "REPORT_DISMISSED"
  | "FLAG_ACTIONED"
  | "FLAG_CLEARED"
  | "EXTEND"
  | "REFUND"
  | "SUSPEND"
  | "REINSTATE";

export interface AdminOverview {
  period: OverviewPeriod;
  days: string[];
  kpis: {
    live: { value: number; added: number; series: number[] };
    paying: { value: number; previous: number; series: number[] };
    revenue: { currency: string; value: number; previous: number; series: number[] };
    unlocks: { value: number; previous: number; series: number[] };
    rejection_rate: { value: number | null; previous: number | null; decided: number; series: number[] };
  };
  pool_growth: { submitted: number[]; approved: number[] };
  plan_mix: {
    plans: { plan_name: string; daily_unlocks: number; companies: number }[];
    cap_hitters: number;
    cap_days: number;
  };
  top_searches: { term: string; searches: number; live: number }[];
  activity: AdminActivityEntry[];
}

export interface AdminActivityEntry {
  kind: AdminActivityKind;
  actor: string | null;
  is_you: boolean;
  subject: string;
  href: string;
  at: string;
}

export interface ReviewSession {
  decided: number;
  approved: number;
  rejected: number;
  median_seconds: number | null;
}
