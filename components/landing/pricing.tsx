import { Check, Clock, Unlock, Users } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { formatNairaFull, PAYMENT_TURNAROUND } from "@/lib/billing";
import type { PublicPlan } from "@/types/public";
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

export const Pricing = function ({ plans }: { plans: PublicPlan[] | null }) {
  return (
    <section id="pricing" className="bg-page scroll-mt-20 px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          kicker="Pricing"
          title="Pay for the CVs you open"
          lead="Free for candidates. Companies subscribe monthly for a daily unlock allowance shared by the whole team."
        />

        {plans && plans.length > 0 ? (
          <Stagger step={0.06} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan) => (
              <StaggerItem key={plan.code} className="flex h-full flex-col rounded-[20px] border bg-white p-7">
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <p className="text-muted-foreground text-sm">
                  {plan.seats === 1 ? "For one recruiter" : `For a team of up to ${plan.seats}`}
                </p>
                <p className="mt-4 mb-1">
                  {plan.price === null ? (
                    <span className="text-muted-foreground text-2xl font-extrabold tracking-tight">
                      To be confirmed
                    </span>
                  ) : (
                    <>
                      <span className="text-[36px] font-extrabold tracking-[-0.035em] tabular-nums">
                        {formatNairaFull(plan.price)}
                      </span>
                      <span className="text-muted-foreground text-[15px] font-semibold"> / month</span>
                    </>
                  )}
                </p>
                <ul className="text-ink-2 [&_svg]:text-primary mt-5 mb-7 grid gap-2.5 text-sm [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_svg]:size-4 [&_svg]:shrink-0">
                  <li>
                    <Unlock />{" "}
                    <span>
                      <b className="tabular-nums">{plan.daily_unlocks}</b> CV unlocks a day
                    </span>
                  </li>
                  <li>
                    <Users /> {plan.seats} team seat{plan.seats === 1 ? "" : "s"}
                  </li>
                  <li>
                    <Clock /> Unused unlocks reset at midnight
                  </li>
                </ul>
                <PlanCta plan={plan} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="mx-auto max-w-xl rounded-[20px] border bg-white p-8 text-center">
            <p className="font-bold">Plans are loading slowly right now.</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Create a company account to see every plan and its price, or try again in a minute.
            </p>
            <Link href="/auth/signup?role=client" className="text-primary mt-4 inline-block text-sm font-bold">
              Create a company account
            </Link>
          </div>
        )}

        <div className="mx-auto mt-10 max-w-4xl rounded-[20px] border bg-white p-6 sm:p-7">
          <p className="font-bold">Every plan includes</p>
          <ul className="text-ink-2 mt-4 grid gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="text-primary mt-0.5 size-4 shrink-0" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-muted-foreground mt-5 text-center text-[13px]">
          Paid by bank transfer and confirmed by our team {PAYMENT_TURNAROUND}. No placement fee when you hire.
        </p>
      </div>
    </section>
  );
};
