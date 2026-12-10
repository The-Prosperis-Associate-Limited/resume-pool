import { CircleCheck, Clock, LockOpen, Users } from "lucide-react";
import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { formatNairaFull, PAYMENT_TURNAROUND } from "@/lib/billing";
import { cn } from "@/lib/utils";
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
          lead="Free for candidates. Companies subscribe monthly for a daily unlock allowance shared by the whole team."
        />

        {plans && plans.length > 0 ? (
          <Stagger inView step={0.07} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan) => {
              const dark = plan.code === top?.code;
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
                    {plan.price === null ? (
                      <span
                        className={cn("text-2xl font-extrabold", dark ? "text-brand-100" : "text-muted-foreground")}
                      >
                        To be confirmed
                      </span>
                    ) : (
                      <>
                        <span className="text-[30px] font-extrabold tracking-[-0.04em] tabular-nums">
                          {formatNairaFull(plan.price)}
                        </span>
                        <span
                          className={cn(
                            "text-[13px] font-semibold",
                            dark ? "text-brand-200/70" : "text-muted-foreground",
                          )}
                        >
                          {" "}
                          / month
                        </span>
                      </>
                    )}
                  </p>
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
                      <Clock /> Unused unlocks reset at midnight
                    </li>
                  </ul>
                  <PlanCta plan={plan} dark={dark} />
                </StaggerItem>
              );
            })}
          </Stagger>
        ) : (
          <div className="mx-auto max-w-xl rounded-[22px] border bg-white p-8 text-center">
            <p className="font-bold">Plans are loading slowly right now.</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Create a company account to see every plan and its price, or try again in a minute.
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
