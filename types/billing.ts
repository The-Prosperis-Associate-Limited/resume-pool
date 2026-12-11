import type { PaginatedResponse } from "@/types/response";
import type { CandidateWorkspace, HireStatus } from "@/types/workspace";
import type { CandidateProfileStatus } from "./auth";
import type { Availability, CvFileMeta, JobType, LanguageLevel, WorkMode } from "./candidate";

export type PlanCode = "BASIC" | "BRONZE" | "SILVER" | "GOLD";

export type BillingPeriod = "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";

export type SubscriptionStatus =
  "AWAITING_PAYMENT" | "PAYMENT_REVIEW" | "ACTIVE" | "EXPIRED" | "CANCELLED" | "SUSPENDED" | "REFUNDED";

export type AdjustmentKind = "EXTEND" | "REFUND" | "SUSPEND" | "REINSTATE";

export type PaymentStatus = "PENDING" | "CONFIRMED" | "REJECTED";

export type PaymentSource = "CLIENT_UPLOAD" | "ADMIN_ATTACHED";

export interface Plan {
  code: PlanCode;
  name: string;
  seats: number;
  daily_unlocks: number;
  price: number | null;
  discount_percent: number;
  trial_days: number;
  trial_unlocks: number;
  available: boolean;
  periods: { period: BillingPeriod; price: number }[];
}

export interface Payment {
  id: string;
  status: PaymentStatus;
  source: PaymentSource;
  file_name: string;
  note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  rejected_reason: string | null;
}

export interface Subscription {
  reference: string;
  status: SubscriptionStatus;
  plan_code: PlanCode;
  plan_name: string;
  seats: number;
  daily_unlocks: number;
  amount: number;
  currency: string;
  period_months: number;
  billing_period: BillingPeriod;
  is_upgrade: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  expired_at: string | null;
  suspended_reason: string | null;
  payments: Payment[];
}

export interface Quota {
  allowance: number;
  used: number;
  left: number;
  resets_at: string;
}

export interface PaymentAccount {
  bank_name: string;
  account_name: string;
  account_number: string;
  placeholder: boolean;
}

export interface BillingOverview {
  upgrade: { until: string; quotes: { plan_code: PlanCode; period: BillingPeriod; amount: number }[] } | null;
  company: { name: string; verified: boolean; verified_email: string | null };
  current: Subscription | null;
  queued: Subscription | null;
  open: Subscription | null;
  payment_account: PaymentAccount | null;
  quota: Quota | null;
  plans: Plan[];
}

export interface BillingSummary {
  company_verified: boolean;
  plan_name: string | null;
  ends_at: string | null;
  quota: Quota | null;
  open: { reference: string; status: SubscriptionStatus; plan_name: string } | null;
}

export interface CompanyVerification {
  verified: boolean;
  verified_at: string | null;
  verified_email: string | null;
}

export interface UnlockResult {
  public_ref: string;
  unlocked_at: string;
  spent: boolean;
  quota: Quota | null;
}

export interface UnlockedListItem {
  public_ref: string;
  name: string;
  photo_url: string | null;
  headline: string | null;
  location: string;
  status: CandidateProfileStatus;
  unlocked_at: string;
  unlocked_by: string | null;
  unlocked_by_you: boolean;
  thread_id: string | null;
  hire_status: HireStatus | null;
  shortlists: number;
}

export type UnlockedScope = "all" | "me";

export interface UnlockedListResponse extends PaginatedResponse<UnlockedListItem> {
  counts: { all: number; mine: number };
}

export interface UnlockedCv {
  public_ref: string;
  status: CandidateProfileStatus;
  unlocked_at: string;
  unlocked_by: string | null;
  months_experience: number;
  personal: {
    first_name: string | null;
    last_name: string | null;
    email: string;
    phone_no: string | null;
    photo_url: string | null;
    state: string | null;
    city: string | null;
  };
  headline: string | null;
  summary: string | null;
  target_roles: string[];
  experiences: {
    title: string;
    employer: string;
    location: string | null;
    started_at: string | null;
    ended_at: string | null;
    is_current: boolean;
    achievements: string | null;
  }[];
  educations: {
    institution: string;
    qualification: string;
    field_of_study: string | null;
    grade: string | null;
    start_year: number | null;
    end_year: number | null;
  }[];
  certifications: { name: string; issuer: string | null; year: number | null }[];
  skills: string[];
  languages: { name: string; level: LanguageLevel }[];
  preferences: {
    job_types: JobType[];
    work_modes: WorkMode[];
    salary_min: number | null;
    salary_max: number | null;
    availability: Availability | null;
    open_to_relocate: boolean;
  };
  cv: CvFileMeta | null;
  workspace: CandidateWorkspace;
}

export interface AdminPaymentItem {
  id: string;
  source: PaymentSource;
  file_name: string;
  mime_type: string;
  note: string | null;
  submitted_at: string;
  waiting_hours: number;
  submitted_by: { name: string | null; email: string } | null;
  status: PaymentStatus;
  reviewed_at: string | null;
  reviewed_by: string | null;
  replaced: boolean;
  rejected_reason: string | null;
  decision_hours: number | null;
  company: { id: string; name: string; verified_email: string | null };
  subscription: {
    reference: string;
    status: SubscriptionStatus;
    plan_name: string;
    billing_period: BillingPeriod;
    is_upgrade: boolean;
    amount: number;
    currency: string;
  };
}

export interface AdminPaymentSummary {
  pending: number;
  oldest_waiting_hours: number | null;
  target_hours: number;
}

export type AdminPaymentShow = "PENDING" | "CONFIRMED" | "RETURNED" | "ALL";

export interface AdminPaymentOverview extends AdminPaymentSummary {
  counts: { pending: number; confirmed: number; returned: number; all: number };
  overdue: number;
  waiting_amount: number;
  recent_days: number;
  confirmed_30d: { count: number; amount: number };
  returned_30d: number;
  median_hours: number | null;
  within_target: number | null;
  reasons: { reason: string; count: number }[];
  weekly: { week_start: string; confirmed: number; returned: number }[];
}

export interface AdminSubscriptionDetail {
  subscription: {
    reference: string;
    status: SubscriptionStatus;
    plan_code: PlanCode;
    plan_name: string;
    seats: number;
    daily_unlocks: number;
    amount: number;
    currency: string;
    period_months: number;
    billing_period: BillingPeriod;
    is_upgrade: boolean;
    starts_at: string | null;
    ends_at: string | null;
    created_at: string;
    confirmed_at: string | null;
    refunded_at: string | null;
    suspended_reason: string | null;
  };
  usage: {
    unlocks: number;
    candidates: number;
    days_total: number | null;
    days_used: number | null;
    per_day: number | null;
    weekly: { week_start: string; count: number }[];
    members: { name: string; count: number }[];
  };
  other_orders: {
    reference: string;
    status: SubscriptionStatus;
    plan_name: string;
    billing_period: BillingPeriod;
    amount: number;
    starts_at: string | null;
    ends_at: string | null;
    created_at: string;
  }[];
  adjustments: {
    id: string;
    kind: AdjustmentKind;
    days: number | null;
    amount: number | null;
    reason: string;
    by: string | null;
    at: string;
  }[];
  company: {
    id: string;
    name: string;
    verified_at: string | null;
    verified_email: string | null;
    current_plan: { reference: string; plan_name: string; ends_at: string | null } | null;
  };
  payments: (Omit<Payment, "status"> & {
    status: PaymentStatus;
    mime_type: string;
    submitted_by: string | null;
    reviewed_by: string | null;
  })[];
}

export interface AdminPaymentDetail extends AdminSubscriptionDetail {
  payment: AdminPaymentItem;
}

export interface AdminSubscriptionListItem {
  reference: string;
  status: SubscriptionStatus;
  company: { id: string; name: string };
  plan_name: string;
  billing_period: BillingPeriod;
  is_upgrade: boolean;
  daily_unlocks: number;
  seats: number;
  amount: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  unlocks: number;
  receipts: number;
  days_left: number | null;
}

export type AdminSubscriptionShow = "ending" | "upgrades";
export type AdminSubscriptionSort = "newest" | "ending" | "amount";

export interface AdminSubscriptionSummary {
  counts: {
    all: number;
    awaiting_payment: number;
    payment_review: number;
    active: number;
    expired: number;
    cancelled: number;
    suspended: number;
    refunded: number;
    live: number;
    ending: number;
    upgrades: number;
  };
  soon_days: number;
  recent_days: number;
  confirmed_30d: { count: number; amount: number };
  refunded_30d: number;
  plan_mix: { name: string; count: number }[];
  period_mix: { name: BillingPeriod; count: number }[];
  ending: {
    reference: string;
    plan_name: string;
    company: string;
    ends_at: string;
    renewal: "booked" | "waiting" | null;
  }[];
  adjustments: {
    id: string;
    kind: AdjustmentKind;
    days: number | null;
    amount: number | null;
    reference: string;
    company: string;
    by: string | null;
    at: string;
  }[];
  weekly: { week_start: string; ordered: number; confirmed: number }[];
}
