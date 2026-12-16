import type { BillingPeriod, PaymentStatus, SubscriptionStatus } from "@/types/billing";

export const PERIODS: { value: BillingPeriod; label: string; per: string; cheaperThan: string | null }[] = [
  { value: "DAILY", label: "Daily", per: "day", cheaperThan: null },
  { value: "WEEKLY", label: "Weekly", per: "week", cheaperThan: "daily" },
  { value: "MONTHLY", label: "Monthly", per: "month", cheaperThan: "weekly" },
  { value: "QUARTERLY", label: "Quarterly", per: "quarter", cheaperThan: "monthly" },
  { value: "YEARLY", label: "Yearly", per: "year", cheaperThan: "quarterly" },
];

export const periodOf = (value: BillingPeriod) => PERIODS.find((period) => period.value === value) ?? PERIODS[2];

export const RECEIPT_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;

// The flow promises a confirmation within a day of the receipt; the owner's team does not confirm on Sundays.
export const PAYMENT_TURNAROUND = "within 24 hours (not on Sundays)";
export const PAYMENT_SUNDAY_NOTE =
  "Payments are not confirmed on Sundays. A receipt sent on a Sunday is confirmed from Monday morning.";

export const formatNairaFull = (amount: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);

export const formatDate = (iso: string | null | undefined, withYear = true) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        ...(withYear && { year: "numeric" }),
        timeZone: "Africa/Lagos",
      })
    : "–";

export const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      })
    : "–";

export const SUBSCRIPTION_STATUS: Record<SubscriptionStatus, { label: string; box: string; dot: string }> = {
  AWAITING_PAYMENT: { label: "Awaiting payment", box: "bg-warn-50 text-warn", dot: "bg-current" },
  PAYMENT_REVIEW: { label: "Checking payment", box: "bg-info-50 text-info", dot: "bg-current animate-pulse" },
  ACTIVE: { label: "Active", box: "bg-success-50 text-success", dot: "bg-current" },
  EXPIRED: { label: "Ended", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
  CANCELLED: { label: "Cancelled", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
  SUSPENDED: { label: "Suspended", box: "bg-danger-50 text-destructive", dot: "bg-current" },
  REFUNDED: { label: "Refunded", box: "bg-violet-50 text-violet", dot: "bg-current" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; box: string; dot: string }> = {
  PENDING: { label: "Being checked", box: "bg-info-50 text-info", dot: "bg-current animate-pulse" },
  CONFIRMED: { label: "Confirmed", box: "bg-success-50 text-success", dot: "bg-current" },
  REJECTED: { label: "Returned", box: "bg-danger-50 text-destructive", dot: "bg-current" },
};

export const unlocksLeftLabel = (left: number) => `${left} unlock${left === 1 ? "" : "s"} left today`;

// The exact time unused unlocks expire, always in Nigerian time.
export const resetLabel = (iso: string) => {
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
  return `${time} Lagos time`;
};
