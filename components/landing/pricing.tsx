"use client";

import { CircleCheck, Clock, LockOpen, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PeriodPicker } from "@/components/billing/period-picker";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { formatNairaFull, PAYMENT_TURNAROUND, periodOf } from "@/lib/billing";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { BillingPeriod } from "@/types/billing";
import type { PublicPlan } from "@/types/public";
import type { APIResponse } from "@/types/response";
import { PlanCta } from "./plan-cta";
import { SectionHead } from "./section-head";

const INCLUDED = [
  "Unlimited browsing and filters",
  "Full CV, name, email and phone on unlock",
  "Shortlists, folders and CV downloads",
  "Saved searches with a daily email digest",
  "Messaging with candidates you've unlocked",
  "Unlocked CVs stay readable after your plan ends",
];

export const Pricing = function ({ plans: rendered }: { plans: PublicPlan[] | null }) {
  const [period, setPeriod] = useState<BillingPeriod>("MONTHLY");
  // A sleeping API can miss the server render, so the browser keeps asking until the plans arrive.
  const { data, error } = useGetData<APIResponse<PublicPlan[]>>({
    url: API_ENDPOINTS.public.plans,
    skipAuth: true,
    silentErrors: true,
    shouldFetch: !rendered?.length,
    staleTime: 10 * 60 * 1000,
    retry: 8,
  });
  const isError = !!error;
  const plans = rendered?.length ? rendered : data?.data.length ? data.data : null;
  const top = plans?.reduce<PublicPlan | null>(
    (best, plan) => (plan.price !== null && (!best || (best.price ?? 0) < plan.price) ? plan : best),
    null,
  );

  return (
    <section id="pricing" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:py-25">
      <div className="mx-auto max-w-300">
        <SectionHead
          kicker="Pricing"
          title="Pay for the CVs you open"
          lead="Free for candidates. Companies subscribe for a daily unlock allowance shared by the whole team."
        />

        {plans && plans.length > 0 && (
          <div className="mb-6 flex justify-center empty:hidden">
            <PeriodPicker plans={plans} value={period} onChange={setPeriod} />
          </div>
        )}

        {plans && plans.length > 0 ? (
          <Stagger inView step={0.07} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan) => {
              const dark = plan.code === top?.code;
              const price = plan.periods?.find((entry) => entry.period === period)?.price ?? null;
              return (
                <StaggerItem
                  key={plan.code}
                  className={cn(
                    "ease-smooth hover:shadow-card flex h-full flex-col rounded-[22px] border p-6.5 transition-[transform,box-shadow,border-color] duration-400 hover:-translate-y-1.5",
                    dark
                      ? "from-brand-900 to-brand-950 border-0 bg-linear-to-b text-white"
                      : "hover:border-brand-100 bg-white",
                  )}
                >
                  <h3 className="text-[17px] font-bold">{plan.name}</h3>
                  <p className={cn("mt-1 text-[12.5px]", dark ? "text-brand-200/70" : "text-muted-foreground")}>
                    {plan.seats === 1 ? "For one recruiter" : `For a team of up to ${plan.seats}`}
                  </p>
                  <p className="mt-5">
                    {price === null ? (
                      <span
                        className={cn("text-2xl font-extrabold", dark ? "text-brand-100" : "text-muted-foreground")}
                      >
                        To be confirmed
                      </span>
                    ) : (
                      <>
                        <span className="text-[30px] font-extrabold tracking-[-0.04em] tabular-nums">
                          {formatNairaFull(price)}
                        </span>
                        <span
                          className={cn(
                            "text-[13px] font-semibold",
                            dark ? "text-brand-200/70" : "text-muted-foreground",
                          )}
                        >
                          {" "}
                          / {periodOf(period).per}
                        </span>
                      </>
                    )}
                  </p>
                  {periodOf(period).cheaperThan && price !== null && plan.discount_percent > 0 && (
                    <p className={cn("mt-1 text-xs font-bold", dark ? "text-brand-300" : "text-success")}>
                      {plan.discount_percent}% less than paying {periodOf(period).cheaperThan}
                    </p>
                  )}
                  <ul
                    className={cn(
                      "mt-5 mb-6 grid gap-2.5 text-[13.5px] [&_li]:flex [&_li]:items-center [&_li]:gap-2.25 [&_svg]:size-4 [&_svg]:shrink-0",
                      dark ? "[&_svg]:text-brand-300" : "[&_svg]:text-primary",
                    )}
                  >
                    <li>
                      <LockOpen />
                      <span>
                        <b className="tabular-nums">{plan.daily_unlocks}</b> CV unlocks a day
                      </span>
                    </li>
                    <li>
                      <Users /> {plan.seats} team seat{plan.seats === 1 ? "" : "s"}
                    </li>
                    <li>
                      <Clock /> Unused unlocks expire 12:00 AM Lagos time
                    </li>
                  </ul>
                  <PlanCta plan={plan} dark={dark} />
                </StaggerItem>
              );
            })}
          </Stagger>
        ) : (
          <div className="mx-auto max-w-xl rounded-[22px] border bg-white p-8 text-center">
            <p className="font-bold" role="status">
              {isError ? "We couldn't load the plans." : "Loading plans…"}
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              {isError
                ? "Refresh the page in a minute, or create a company account to see every plan."
                : "This can take a few seconds."}
            </p>
            <Link href="/auth/signup?role=client" className="text-primary mt-4 inline-block text-sm font-bold">
              Create a company account
            </Link>
          </div>
        )}

        <Reveal
          inView
          className="bg-page mt-7 grid gap-x-6 gap-y-3 rounded-[20px] px-6.5 py-5.5 text-[13.5px] font-medium sm:grid-cols-2 lg:grid-cols-3"
        >
          {INCLUDED.map((item) => (
            <p key={item} className="flex items-center gap-2.25">
              <CircleCheck className="text-success size-4 shrink-0" /> {item}
            </p>
          ))}
        </Reveal>
        <p className="text-muted-foreground mt-4 text-center text-xs">
          Paid by bank transfer and confirmed by our team {PAYMENT_TURNAROUND}. No placement fee when you hire.
        </p>
      </div>
    </section>
  );
};
