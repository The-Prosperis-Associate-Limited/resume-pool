import type { AbuseFlagStatus, CompanyFilter, ReportStatus } from "@/types/admin-ops";
import type { AdminArea, AdminRole, SessionUser } from "@/types/auth";
import type { AdjustmentKind } from "@/types/billing";

export type PillStyle = { label: string; box: string; dot: string };

export const ADMIN_ROLES: { value: AdminRole; label: string; description: string }[] = [
  { value: "SUPER_ADMIN", label: "Super admin", description: "Everything, including the team and plans" },
  { value: "REVIEWER", label: "Reviewer", description: "CV review and reports" },
  { value: "FINANCE", label: "Finance", description: "Payments, subscriptions, refunds and plans" },
  { value: "SUPPORT", label: "Support", description: "Reports, companies, candidates and abuse watch" },
  { value: "READ_ONLY", label: "Read-only", description: "Can look at everything, change nothing" },
];

export const ADMIN_ROLE_LABEL = Object.fromEntries(ADMIN_ROLES.map((role) => [role.value, role.label])) as Record<
  AdminRole,
  string
>;

export const canWrite = (user: SessionUser | undefined, area: AdminArea) => !!user?.admin?.write_areas.includes(area);

export const REPORT_STATUS: Record<ReportStatus, PillStyle> = {
  OPEN: { label: "Open", box: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  VALID: { label: "Upheld", box: "bg-rose-50 text-rose-800", dot: "bg-rose-500" },
  DISMISSED: { label: "Dismissed", box: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
};

export const FLAG_STATUS: Record<AbuseFlagStatus, PillStyle> = {
  OPEN: { label: "Open", box: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  ACTIONED: { label: "Dealt with", box: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  DISMISSED: { label: "Dismissed", box: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
};

export const ACCOUNT_STATUS: Record<"ACTIVE" | "SUSPENDED" | "DEACTIVATED", PillStyle> = {
  ACTIVE: { label: "Active", box: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  SUSPENDED: { label: "Suspended", box: "bg-rose-50 text-rose-800", dot: "bg-rose-500" },
  DEACTIVATED: { label: "Deactivated", box: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
};

export const COMPANY_FILTERS: { value: CompanyFilter | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE_PLAN", label: "On a plan" },
  { value: "NO_PLAN", label: "No plan" },
  { value: "UNVERIFIED", label: "Unverified" },
  { value: "SUSPENDED", label: "Suspended" },
];

export const ADJUSTMENT_LABEL: Record<AdjustmentKind, string> = {
  EXTEND: "Extended",
  REFUND: "Refunded",
  SUSPEND: "Suspended",
  REINSTATE: "Reinstated",
};

export const MIN_ADMIN_REASON = 10;

export const formatRelative = (iso: string) => {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
};
