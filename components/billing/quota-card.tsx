"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useBillingSummary } from "@/hooks/use-billing-summary";
import { useSession } from "@/hooks/use-session";
import { formatDate, resetLabel } from "@/lib/billing";
import { fadeUp, SOFT_SPRING } from "@/lib/motion";

// The sidebar's plan line on every workspace page, as in the mockup.
export const QuotaCard = function ({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useSession();
  const { summary } = useBillingSummary({ enabled: !!user && !user.needs_company_details });

  if (!summary) return <Skeleton className="h-32 rounded-2xl" />;

  const link = (label: string) => (
    <Link
      href="/dashboard/billing"
      onClick={onNavigate}
      className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white hover:underline"
    >
      {label} <ArrowRight className="size-3.5" />
    </Link>
  );

  const quota = summary.plan_name ? summary.quota : null;

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="quota-card relative overflow-hidden rounded-2xl p-4 text-white shadow-[0_14px_30px_-16px_rgb(10_47_44/0.8)] *:relative"
    >
      {quota ? (
        <>
          <p className="text-brand-200 flex items-baseline justify-between gap-2 text-xs">
            <b>{summary.plan_name} plan</b>
            <span>Resets {resetLabel(quota.resets_at).replace("Midnight", "at midnight")}</span>
          </p>
          <p className="mt-3 flex items-baseline gap-1.5">
            <motion.b
              key={quota.left}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SOFT_SPRING}
              className="text-[28px] leading-none font-extrabold tracking-[-0.04em] tabular-nums"
            >
              {quota.left}
            </motion.b>
            <span className="text-[13px] text-teal-50/80">of {quota.allowance} unlocks left today</span>
          </p>
          <div
            className="my-3 grid gap-0.5"
            style={{ gridTemplateColumns: `repeat(${Math.min(quota.allowance, 25)}, minmax(0, 1fr))` }}
            aria-hidden
          >
            {Array.from({ length: quota.allowance }, (_, i) => (
              <motion.i
                key={i}
                className={i < quota.left ? "h-1.5 rounded-[3px] bg-white" : "h-1.5 rounded-[3px] bg-white/20"}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ ...SOFT_SPRING, delay: 0.3 + i * 0.03 }}
              />
            ))}
          </div>
          <p className="text-[11.5px] text-teal-50/70">Plan ends {formatDate(summary.ends_at, false)}</p>
          {link("Plan & billing")}
        </>
      ) : (
        <>
          <p className="text-sm font-bold">{summary.open ? `${summary.open.plan_name} plan` : "No active plan"}</p>
          <p className="mt-1 text-xs text-teal-50/75">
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
    </motion.div>
  );
};
