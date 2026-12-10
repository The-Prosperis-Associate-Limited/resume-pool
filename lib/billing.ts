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
  AWAITING_PAYMENT: { label: "Awaiting payment", box: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  PAYMENT_REVIEW: { label: "Checking payment", box: "bg-sky-50 text-sky-800", dot: "bg-sky-500" },
  ACTIVE: { label: "Active", box: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  EXPIRED: { label: "Ended", box: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
  CANCELLED: { label: "Cancelled", box: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  SUSPENDED: { label: "Suspended", box: "bg-rose-50 text-rose-800", dot: "bg-rose-500" },
  REFUNDED: { label: "Refunded", box: "bg-violet-50 text-violet-800", dot: "bg-violet-500" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; box: string; dot: string }> = {
  PENDING: { label: "Being checked", box: "bg-sky-50 text-sky-800", dot: "bg-sky-500" },
  CONFIRMED: { label: "Confirmed", box: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  REJECTED: { label: "Returned", box: "bg-rose-50 text-rose-800", dot: "bg-rose-500" },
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
