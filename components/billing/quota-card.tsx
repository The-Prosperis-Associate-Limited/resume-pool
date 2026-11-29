"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useBillingSummary } from "@/hooks/use-billing-summary";
import { useSession } from "@/hooks/use-session";
import { formatDate } from "@/lib/billing";
import { QuotaMeter } from "./quota-meter";

// The sidebar's plan line on every workspace page, as in the mockup.
export const QuotaCard = function ({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useSession();
  const { summary } = useBillingSummary({ enabled: !!user && !user.needs_company_details });

  if (!summary) return <Skeleton className="h-28 rounded-xl" />;

  const link = (label: string) => (
    <Link
      href="/dashboard/billing"
      onClick={onNavigate}
      className="text-primary mt-2.5 inline-flex items-center gap-1 text-xs font-bold"
    >
      {label} <ArrowRight className="size-3.5" />
    </Link>
  );

  return (
    <div className="bg-page rounded-xl border p-3.5">
      {summary.plan_name && summary.quota ? (
        <>
          <p className="flex items-baseline justify-between gap-2 text-sm">
            <b>{summary.plan_name} plan</b>
            <span className="text-muted-foreground text-xs">Ends {formatDate(summary.ends_at, false)}</span>
          </p>
          <div className="mt-2">
            <QuotaMeter quota={summary.quota} />
          </div>
          {link("Upgrade plan")}
        </>
      ) : (
        <>
          <p className="text-sm font-bold">{summary.open ? `${summary.open.plan_name} plan` : "No active plan"}</p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {!summary.company_verified
              ? "Verify your company, then choose a plan to unlock CVs."
              : summary.open?.status === "PAYMENT_REVIEW"
                ? "We're confirming your payment."
                : summary.open
                  ? "Waiting for your transfer and receipt."
                  : "Browsing is free. Choose a plan to unlock CVs."}
          </p>
          {link(
            !summary.company_verified
              ? "Verify company"
              : summary.open?.status === "PAYMENT_REVIEW"
                ? "View payment"
                : summary.open
                  ? "Pay now"
                  : "Choose a plan",
          )}
        </>
      )}
    </div>
  );
};
