"use client";

import { FileLock2, Search, Unlock } from "lucide-react";
import Link from "next/link";
import { Ring } from "@/components/charts/ring";
import { PoolSearchArt } from "@/components/illustrations/empty-art";
import { CountUp } from "@/components/motion/count-up";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { BillingSummary } from "@/types/billing";
import type { WorkspaceHome } from "@/types/workspace";

const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });

interface Props {
  billing: BillingSummary | undefined;
  todayByMember: WorkspaceHome["today_by_member"] | undefined;
  isOwner: boolean;
}

export const TodayCard = function ({ billing, todayByMember, isOwner }: Props) {
  if (!billing) return <Skeleton className="h-60 rounded-[22px]" />;

  const quota = billing.plan_name ? billing.quota : null;

  return (
    <section className="brand-hero relative grid h-full items-center gap-6 overflow-hidden rounded-[22px] p-5 text-white sm:grid-cols-[auto_minmax(0,1fr)] sm:p-6">
      {quota ? (
        <>
          <Ring
            value={quota.allowance ? (quota.used / quota.allowance) * 100 : 0}
            size={148}
            stroke={12}
            color="var(--art-glow)"
            track="rgb(255 255 255 / 0.12)"
            label={`${quota.used} of ${quota.allowance} unlocks used today`}
          >
            <span className="text-center">
              <b className="block text-[30px] leading-none tracking-[-0.04em]">
                <CountUp value={quota.used} />
              </b>
              <span className="text-art-muted text-[11px] font-semibold">of {quota.allowance} used</span>
            </span>
          </Ring>
          <div className="relative min-w-0">
            <p className="text-art-mint text-xs font-bold tracking-[0.08em] uppercase">Today&apos;s unlocks</p>
            <h2 className="mt-2 text-[22px] leading-tight font-extrabold tracking-[-0.03em]">
              {quota.left} unlock{quota.left === 1 ? "" : "s"} left, resetting at {timeOf(quota.resets_at)}
            </h2>
            <p className="text-art-muted mt-2 text-[13.5px]">
              Unlocks you don&apos;t use today don&apos;t roll over. Reopening a CV you&apos;ve already unlocked is
              always free.
            </p>
            {!!todayByMember?.length && (
              <p className="mt-3.5 flex flex-wrap gap-x-4.5 gap-y-1 text-[12.5px] text-white/80">
                {todayByMember.map((member) => (
                  <span key={member.user_id ?? "former"}>
                    <b className="text-white">{member.is_you ? "You" : firstName(member.name)}</b> {member.count}
                  </span>
                ))}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="white" size="sm">
                <Link href="/dashboard/search">
                  <Search /> Search the pool
                </Link>
              </Button>
              <Button asChild variant="glass" size="sm">
                <Link href="/dashboard/unlocked">
                  <FileLock2 /> Unlocked CVs
                </Link>
              </Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <PoolSearchArt className="h-28 w-40" />
          <div className="relative min-w-0">
            <p className="text-art-mint text-xs font-bold tracking-[0.08em] uppercase">
              {billing.open?.status === "PAYMENT_REVIEW" ? "Payment in review" : "No plan yet"}
            </p>
            <h2 className="mt-2 text-[22px] leading-tight font-extrabold tracking-[-0.03em]">
              {billing.open?.status === "PAYMENT_REVIEW"
                ? "We're confirming your payment"
                : "Search for free, unlock when you're ready"}
            </h2>
            <p className="text-art-muted mt-2 text-[13.5px]">
              {billing.open?.status === "PAYMENT_REVIEW"
                ? `Unlocking opens as soon as your ${billing.open.plan_name} payment is confirmed.`
                : isOwner
                  ? "Every profile is reviewed and anonymised. Choose a plan to see full CVs and contact details."
                  : "Every profile is reviewed and anonymised. Your company's owner can choose a plan to unlock full CVs."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="white" size="sm">
                <Link href="/dashboard/search">
                  <Search /> Search the pool
                </Link>
              </Button>
              {isOwner && !billing.open && (
                <Button asChild variant="glass" size="sm">
                  <Link href="/dashboard/billing">
                    <Unlock /> {billing.company_verified ? "Choose a plan" : "Verify your company"}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
};
