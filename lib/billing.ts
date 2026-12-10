import type { PaymentStatus, SubscriptionStatus } from "@/types/billing";

export const RECEIPT_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;

// The flow promises a confirmation within a day of the receipt.
export const PAYMENT_TURNAROUND = "within 24 hours";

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

export const resetLabel = (iso: string) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Lagos",
  }).formatToParts(new Date(iso));
  const hour = parts.find((part) => part.type === "hour")?.value;
  const minute = parts.find((part) => part.type === "minute")?.value;
  return hour === "00" && minute === "00" ? "Midnight" : `${hour}:${minute}`;
};
