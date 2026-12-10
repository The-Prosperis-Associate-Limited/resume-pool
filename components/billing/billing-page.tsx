"use client";

import { ArrowRight, Building2, CalendarClock, Landmark, Receipt, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { Ring } from "@/components/charts/ring";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CardHead } from "@/components/shared/card-head";
import { Notice } from "@/components/shared/notice";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate, formatNairaFull, PAYMENT_TURNAROUND, periodOf, resetLabel } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { BillingOverview, Subscription } from "@/types/billing";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import type { Team } from "@/types/workspace";
import { CompanyVerificationCard } from "./company-verification-card";
import { PaymentOrder } from "./payment-order";
import { PlanGrid } from "./plan-grid";

const DAY_MS = 24 * 60 * 60 * 1000;

const CurrentPlan = function ({ overview }: { overview: BillingOverview }) {
  const { current, queued, quota } = overview;
  const [now] = useState(() => Date.now());

  if (!current || !quota || !current.starts_at || !current.ends_at) return null;

  const start = new Date(current.starts_at).getTime();
  const end = new Date(current.ends_at).getTime();
  const total = Math.max(1, Math.round((end - start) / DAY_MS));
  const daysLeft = Math.max(0, Math.ceil((end - now) / DAY_MS));
  const elapsed = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  const reset = resetLabel(quota.resets_at);

  return (
    <section className="brand-hero relative grid gap-6 overflow-hidden rounded-[22px] p-5 text-white *:relative sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6">
      <div className="min-w-0">
        <p className="text-brand-200 text-xs font-bold tracking-[0.08em] uppercase">Current plan</p>
        <h2 className="mt-1.5 text-[26px] leading-tight font-extrabold tracking-[-0.035em]">{current.plan_name}</h2>
        <p className="mt-1 text-sm text-white/75">
          {formatNairaFull(current.amount)}{" "}
          {current.is_upgrade ? "to upgrade" : `a ${periodOf(current.billing_period).per}`} · {current.daily_unlocks}{" "}
          unlocks a day · {current.seats} seat
          {current.seats === 1 ? "" : "s"}
        </p>
        <div className="mt-5 max-w-md">
          <p className="mb-1.5 flex justify-between gap-3 text-xs text-white/70">
            <span>
              {formatDate(current.starts_at, false)} to {formatDate(current.ends_at)}
            </span>
            <b className="text-white">
              {daysLeft} of {total} days left
            </b>
          </p>
          <Meter value={elapsed} label="Plan period used" className="bg-white/15" fillClassName="bg-brand-300" />
        </div>
        {queued ? (
          <p className="mt-4 inline-flex items-center gap-2 rounded-[10px] bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <CalendarClock className="size-3.5" /> Renewal paid: {queued.plan_name} from {formatDate(queued.starts_at)}
          </p>
        ) : (
          <p className="mt-4 text-xs text-white/65">
            Plans don&apos;t renew by themselves. Renew below before {formatDate(current.ends_at)} to avoid a gap.
          </p>
        )}
      </div>
      <div className="flex items-center gap-4 sm:flex-col sm:justify-center sm:text-center">
        <Ring
          value={quota.allowance ? (quota.left / quota.allowance) * 100 : 0}
          size={108}
          stroke={9}
          color="var(--brand-300)"
          track="rgb(255 255 255 / 0.14)"
          label={`${quota.left} of ${quota.allowance} unlocks left today`}
        >
          <b className="block text-[28px] font-extrabold tracking-[-0.04em] tabular-nums">{quota.left}</b>
          <span className="text-[11px] text-white/70">of {quota.allowance} left</span>
        </Ring>
        <p className="grid gap-0.5 text-xs text-white/70">
          <span>Resets at {reset}</span>
          <span>Reopening an unlocked CV is free</span>
        </p>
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

  const period = (entry: Subscription) =>
    entry.starts_at
      ? `${formatDate(entry.starts_at, false)} – ${formatDate(entry.ends_at)}`
      : formatDate(entry.cancelled_at ?? entry.created_at);

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <CardHead
        title={
          <>
            <Receipt /> Payment history
          </>
        }
        sub="Every plan your company has paid for"
        className="px-5 pt-5 pb-4"
      />
      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="text-muted-foreground border-line-2 bg-page/60 border-y text-left text-[11.5px] font-semibold tracking-wide uppercase [&_th]:px-5 [&_th]:py-2.5">
            <th>Reference</th>
            <th>Plan</th>
            <th className="text-right">Amount</th>
            <th>Period</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody className="divide-line-2 divide-y">
          {rows.map((entry) => (
            <tr key={entry.reference} className="hover:bg-page/60 transition-colors [&_td]:px-5 [&_td]:py-3">
              <td className="font-mono text-xs font-semibold">{entry.reference}</td>
              <td className="font-semibold">{entry.plan_name}</td>
              <td className="text-right font-semibold tabular-nums">{formatNairaFull(entry.amount)}</td>
              <td className="text-muted-foreground">{period(entry)}</td>
              <td>
                <StatusBadge kind="subscription" status={entry.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-line-2 border-line-2 divide-y border-t md:hidden">
        {rows.map((entry) => (
          <li key={entry.reference} className="grid gap-1 px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <b className="text-sm">{entry.plan_name}</b>
              <StatusBadge kind="subscription" status={entry.status} />
            </div>
            <p className="text-muted-foreground flex justify-between gap-2 text-xs">
              <span className="font-mono">{entry.reference}</span>
              <b className="text-ink-2 tabular-nums">{formatNairaFull(entry.amount)}</b>
            </p>
            <p className="text-muted-foreground text-xs">{period(entry)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
};

const CompanyCard = function ({ company }: { company: BillingOverview["company"] }) {
  const domain = company.verified_email?.split("@")[1];

  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Building2 /> Company
          </>
        }
        aside={
          company.verified ? (
            <span className="bg-success-50 text-success inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-[11.5px] font-bold">
              <ShieldCheck className="size-3.5" /> Verified
            </span>
          ) : (
            <span className="bg-warn-50 text-warn inline-flex h-5.5 items-center rounded-full px-2 text-[11.5px] font-bold">
              Not verified
            </span>
          )
        }
      />
      <p className="mt-3 text-[15px] font-bold break-words">{company.name}</p>
      <p className="text-muted-foreground mt-0.5 text-xs">
        {domain
          ? `Verified through @${domain}. Teammates join with that domain.`
          : "Verify with a company email to choose a plan and invite your team."}
      </p>
    </Card>
  );
};

const SeatsLink = function () {
  const { data } = useGetData<APIResponse<Team>>({ url: API_ENDPOINTS.client.team });
  const seats = data?.data.seats;

  return (
    <Link
      href="/dashboard/team"
      className="ease-smooth hover:shadow-card group flex items-center gap-3 rounded-[18px] border bg-white p-4 shadow-xs transition-shadow duration-300"
    >
      <span className="bg-info-50 text-info grid size-10 shrink-0 place-items-center rounded-[12px]">
        <Users className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-sm">Team seats</b>
        <span className="text-muted-foreground text-xs">
          {seats ? `${seats.used} of ${seats.limit} in use` : "Loading…"}
        </span>
      </span>
      <ArrowRight className="text-subtle size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
};

const HowItWorks = function () {
  const steps = [
    "Choose a plan. We give you an account and a reference.",
    "Transfer the exact amount with the reference as the narration.",
    "Upload the receipt here, or send it to us by email or WhatsApp.",
    `We confirm it ${PAYMENT_TURNAROUND} and your unlocks start.`,
  ];

  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Landmark /> Paying by transfer
          </>
        }
        sub="No card needed, and nothing renews by itself"
      />
      <ol className="mt-4 grid gap-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3 text-[13px]">
            <span className="bg-brand-50 text-brand-700 grid size-5.5 shrink-0 place-items-center rounded-full text-[11px] font-bold">
              {index + 1}
            </span>
            <span className="text-ink-2">{step}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
};

export const BillingPage = function () {
  const { data } = useGetData<APIResponse<BillingOverview>>({ url: API_ENDPOINTS.client.billing, staleTime: 0 });
  const overview = data?.data;
  const { user } = useSession();
  const isOwner = user?.client_account?.role !== "MEMBER";

  if (!overview) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-5">
            <Skeleton className="h-52 rounded-[22px]" />
            <Skeleton className="h-80 rounded-[18px]" />
          </div>
          <Skeleton className="h-96 rounded-[18px]" />
        </div>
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        eyebrow={company.name}
        title="Plan & billing"
        description="Daily to yearly plans paid by bank transfer. Unlocks are shared by your whole team."
      />

      {!isOwner && (
        <Notice tone="brand">
          You can see your company&apos;s plan and unlocks. Only the owner can verify the company, choose a plan or pay.
        </Notice>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Stagger step={0.07} className="grid grid-cols-[minmax(0,1fr)] gap-5">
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
              currentPeriod={current?.billing_period ?? null}
              upgrade={overview.upgrade}
            />
          </StaggerItem>

          <StaggerItem>
            <History />
          </StaggerItem>
        </Stagger>

        <Stagger step={0.07} className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <StaggerItem>
            <CompanyCard company={company} />
          </StaggerItem>
          <StaggerItem>
            <SeatsLink />
          </StaggerItem>
          <StaggerItem className="sm:col-span-2 xl:col-span-1">
            <HowItWorks />
          </StaggerItem>
        </Stagger>
      </div>
    </div>
  );
};
