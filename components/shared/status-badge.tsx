import { PAYMENT_STATUS, SUBSCRIPTION_STATUS } from "@/lib/billing";
import { cn } from "@/lib/utils";
import type { CandidateProfileStatus } from "@/types/auth";
import type { PaymentStatus, SubscriptionStatus } from "@/types/billing";

export type BadgeStyle = { label: string; box: string; dot: string };

const PROFILE: Record<CandidateProfileStatus, BadgeStyle> = {
  UNSUBMITTED: { label: "Not live yet", box: "bg-warn-50 text-warn", dot: "bg-current" },
  PENDING: { label: "In review", box: "bg-warn-50 text-warn", dot: "bg-current animate-pulse" },
  LIVE: { label: "Live", box: "bg-success-50 text-success", dot: "bg-current animate-pulse" },
  REJECTED: { label: "Needs changes", box: "bg-danger-50 text-destructive", dot: "bg-current" },
  PAUSED: { label: "Paused", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
  HIRED: { label: "Hired", box: "bg-violet-50 text-violet", dot: "bg-current" },
  REMOVED: { label: "Removed", box: "bg-line-2 text-subtle", dot: "bg-current" },
};

type Props = { className?: string } & (
  | { kind?: "profile"; status: CandidateProfileStatus }
  | { kind: "subscription"; status: SubscriptionStatus }
  | { kind: "payment"; status: PaymentStatus }
  | { kind: "custom"; style: BadgeStyle }
);

const styleOf = (props: Props) =>
  props.kind === "custom"
    ? props.style
    : props.kind === "subscription"
      ? SUBSCRIPTION_STATUS[props.status]
      : props.kind === "payment"
        ? PAYMENT_STATUS[props.status]
        : PROFILE[props.status];

export const StatusBadge = function (props: Props) {
  const style = styleOf(props);

  return (
    <span
      className={cn(
        "inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-full px-2.25 text-[11.5px] font-semibold whitespace-nowrap",
        style.box,
        props.className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
};
