import type { AbuseFlagStatus, ReportStatus } from "@/types/admin-ops";
import type { AdminArea, AdminRole, SessionUser } from "@/types/auth";
import type { AdjustmentKind } from "@/types/billing";

import type { BadgeStyle } from "@/components/shared/status-badge";

export const ADMIN_ROLES: { value: AdminRole; label: string; description: string }[] = [
  { value: "SUPER_ADMIN", label: "Super admin", description: "Everything, including the team and plans" },
  { value: "REVIEWER", label: "Reviewer", description: "CV review and reports" },
  { value: "FINANCE", label: "Finance", description: "Payments, subscriptions, refunds and plans" },
  { value: "SUPPORT", label: "Support", description: "Reports, companies, candidates, abuse watch and articles" },
  { value: "READ_ONLY", label: "Read-only", description: "Can look at everything, change nothing" },
];

export const ADMIN_ROLE_LABEL = Object.fromEntries(ADMIN_ROLES.map((role) => [role.value, role.label])) as Record<
  AdminRole,
  string
>;

export const AREA_LABEL: Record<AdminArea, string> = {
  reviews: "CV review",
  reports: "Reports",
  billing: "Payments and subscriptions",
  plans: "Plans and pricing",
  companies: "Companies",
  candidates: "Candidates",
  abuse: "Abuse watch",
  content: "Articles",
};

export const AREAS = Object.keys(AREA_LABEL) as AdminArea[];

export const canWrite = (user: SessionUser | undefined, area: AdminArea) => !!user?.admin?.write_areas.includes(area);

export const REPORT_STATUS: Record<ReportStatus, BadgeStyle> = {
  OPEN: { label: "Open", box: "bg-warn-50 text-warn", dot: "bg-current" },
  VALID: { label: "Upheld", box: "bg-danger-50 text-destructive", dot: "bg-current" },
  DISMISSED: { label: "Dismissed", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
};

export const FLAG_STATUS: Record<AbuseFlagStatus, BadgeStyle> = {
  OPEN: { label: "Open", box: "bg-warn-50 text-warn", dot: "bg-current" },
  ACTIONED: { label: "Dealt with", box: "bg-success-50 text-success", dot: "bg-current" },
  DISMISSED: { label: "Dismissed", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
};

export const ACCOUNT_STATUS: Record<"ACTIVE" | "SUSPENDED" | "DEACTIVATED", BadgeStyle> = {
  ACTIVE: { label: "Active", box: "bg-success-50 text-success", dot: "bg-current" },
  SUSPENDED: { label: "Suspended", box: "bg-danger-50 text-destructive", dot: "bg-current" },
  DEACTIVATED: { label: "Deactivated", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
};

export const PLAN_COLOURS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-2)", "var(--chart-4)", "var(--chart-5)"];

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
