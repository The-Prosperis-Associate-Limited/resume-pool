"use client";

import { CalendarClock, ShieldCheck } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Notice } from "@/components/shared/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate, formatNairaFull, SUBSCRIPTION_STATUS } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { BillingOverview, Subscription } from "@/types/billing";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { CompanyVerificationCard } from "./company-verification-card";
import { PaymentOrder } from "./payment-order";
import { PlanGrid } from "./plan-grid";
import { QuotaMeter } from "./quota-meter";

const StatusPill = function ({ status }: { status: Subscription["status"] }) {
  const style = SUBSCRIPTION_STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap",
        style.box,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
};

const CurrentPlan = function ({ overview }: { overview: BillingOverview }) {
  const { current, queued, quota } = overview;

  if (!current || !quota) return null;

  return (
    <section className="from-brand-700 to-brand-900 grid gap-5 rounded-2xl bg-gradient-to-br p-5 text-white sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-6">
      <div>
        <p className="text-xs font-bold tracking-wide text-teal-200 uppercase">Current plan</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{current.plan_name}</h2>
        <p className="mt-1 text-sm text-teal-100/80">
          {current.daily_unlocks} unlocks a day · {current.seats} seat{current.seats === 1 ? "" : "s"} ·{" "}
          {formatDate(current.starts_at)} to {formatDate(current.ends_at)}
        </p>
        {queued ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <CalendarClock className="size-3.5" /> Renewal paid: {queued.plan_name} from {formatDate(queued.starts_at)}
          </p>
        ) : (
          <p className="mt-3 text-xs text-teal-100/70">
            Plans don&apos;t renew by themselves. Renew below before {formatDate(current.ends_at)} to avoid a gap.
          </p>
        )}
      </div>
      <div className="self-end">
        <QuotaMeter quota={quota} tone="brand" />
        <p className="mt-2 text-xs text-teal-100/70">Resets at midnight. Reopening a CV you unlocked is always free.</p>
      </div>
    </section>
  );
};

const History = function () {
  const { data } = useGetData<PaginatedResponse<Subscription>>({
    url: `${API_ENDPOINTS.client.billingHistory}?limit=20`,
    staleTime: 0,
  });
  const rows = data?.data.filter((entry) => entry.status !== "AWAITING_PAYMENT" && entry.status !== "PAYMENT_REVIEW");

  if (!rows?.length) return null;

  return (
    <section>
      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Payment history</h2>
      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-muted-foreground border-b text-left text-xs">
            <tr className="[&_th]:px-4 [&_th]:py-3 [&_th]:font-semibold">
              <th>Reference</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Period</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry) => (
              <tr key={entry.reference} className="border-b last:border-b-0 [&_td]:px-4 [&_td]:py-3">
                <td className="font-mono text-xs font-semibold">{entry.reference}</td>
                <td className="font-semibold">{entry.plan_name}</td>
                <td className="tabular-nums">{formatNairaFull(entry.amount)}</td>
                <td className="text-muted-foreground">
                  {entry.starts_at
                    ? `${formatDate(entry.starts_at, false)} – ${formatDate(entry.ends_at)}`
                    : formatDate(entry.cancelled_at ?? entry.created_at)}
                </td>
                <td>
                  <StatusPill status={entry.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const BillingPage = function () {
  const { data } = useGetData<APIResponse<BillingOverview>>({ url: API_ENDPOINTS.client.billing, staleTime: 0 });
  const overview = data?.data;
  const { user } = useSession();
  const isOwner = user?.client_account?.role !== "MEMBER";

  if (!overview) {
    return (
      <div className="grid gap-5">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  const { company, current, queued, open, payment_account } = overview;
  const blockedReason = !isOwner
    ? "Only your company's owner can change the plan"
    : !company.verified
      ? "Verify your company to choose a plan"
      : open?.status === "PAYMENT_REVIEW"
        ? "We're checking your payment"
        : queued
          ? "Your renewal is already paid"
          : null;

  return (
    <Stagger step={0.07} className="grid grid-cols-[minmax(0,1fr)] gap-7">
      <StaggerItem>
        <h1 className="text-2xl font-extrabold tracking-tight">Plan &amp; billing</h1>
        <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 text-sm">
          {company.name}
          {company.verified && (
            <span className="text-brand-700 inline-flex items-center gap-1 font-semibold">
              <ShieldCheck className="size-4" /> Verified
              {company.verified_email ? ` via ${company.verified_email.split("@")[1]}` : ""}
            </span>
          )}
        </p>
      </StaggerItem>

      {!isOwner && (
        <StaggerItem>
          <Notice tone="brand">
            You can see your company&apos;s plan and unlocks. Only the owner can verify the company, choose a plan or
            pay.
          </Notice>
        </StaggerItem>
      )}

      {isOwner && !company.verified && (
        <StaggerItem>
          <CompanyVerificationCard companyName={company.name} />
        </StaggerItem>
      )}

      {current && (
        <StaggerItem>
          <CurrentPlan overview={overview} />
        </StaggerItem>
      )}

      {isOwner && open && payment_account && (
        <StaggerItem>
          <PaymentOrder key={open.reference} order={open} account={payment_account} />
        </StaggerItem>
      )}

      <StaggerItem>
        <PlanGrid
          plans={overview.plans}
          currentCode={current?.plan_code ?? null}
          openCode={open?.plan_code ?? null}
          canChoose={!blockedReason}
          blockedReason={blockedReason}
        />
      </StaggerItem>

      <StaggerItem>
        <History />
      </StaggerItem>
    </Stagger>
  );
};
