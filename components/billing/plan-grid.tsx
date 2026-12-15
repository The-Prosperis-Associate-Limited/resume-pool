"use client";

import { Check, Clock, Unlock, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate, formatNairaFull, periodOf } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { BillingOverview, BillingPeriod, Plan, PlanCode } from "@/types/billing";
import { PeriodPicker } from "./period-picker";

interface Props {
  plans: Plan[];
  currentCode: PlanCode | null;
  openCode: PlanCode | null;
  canChoose: boolean;
  blockedReason: string | null;
  currentPeriod: BillingPeriod | null;
  upgrade: BillingOverview["upgrade"];
}

export const PlanGrid = function ({
  plans,
  currentCode,
  openCode,
  canChoose,
  blockedReason,
  currentPeriod,
  upgrade,
}: Props) {
  const [choosing, setChoosing] = useState<Plan | null>(null);
  const [period, setPeriod] = useState<BillingPeriod>(currentPeriod ?? "MONTHLY");
  const priceOf = (plan: Plan) => plan.periods?.find((entry) => entry.period === period)?.price ?? null;
  const upgradeOf = (plan: Plan) =>
    upgrade?.quotes.find((quote) => quote.plan_code === plan.code && quote.period === period) ?? null;
  const per = periodOf(period).per;

  const subscribe = useSubmitData<{ plan_code: PlanCode; period: BillingPeriod }>({
    url: API_ENDPOINTS.client.subscribe,
    onSuccessMessage: "Order created. Transfer the amount below and upload your receipt.",
    onSuccess: () => setChoosing(null),
  });

  const actionFor = (plan: Plan) => {
    if (priceOf(plan) === null) return { label: "Price coming soon", disabled: true };
    if (plan.code === openCode) return { label: "Awaiting your payment", disabled: true };
    if (plan.code === currentCode) return { label: "Renew this plan", disabled: !canChoose };
    if (upgradeOf(plan)) return { label: `Upgrade to ${plan.name}`, disabled: !canChoose };
    return { label: currentCode ? `Switch to ${plan.name}` : `Choose ${plan.name}`, disabled: !canChoose };
  };

  return (
    <section>
      <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">
            {currentCode ? "Renew or change plan" : "Choose a plan"}
          </h2>
          <p className="text-muted-foreground text-[13px]">
            Paid by bank transfer. Unlocks are shared by your whole team.
          </p>
        </div>
        {blockedReason && (
          <span className="bg-line-2 text-ink-2 rounded-full px-2.5 py-1 text-xs font-semibold">{blockedReason}</span>
        )}
      </div>

      <div className="mb-3.5 flex flex-wrap items-center gap-3">
        <PeriodPicker plans={plans} value={period} onChange={setPeriod} />
        {upgrade && upgrade.quotes.some((quote) => quote.period === period) && (
          <p className="text-muted-foreground text-[13px]">
            Upgrade by {formatDate(upgrade.until)} and pay only the difference.
          </p>
        )}
      </div>

      <Stagger step={0.06} className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {plans.map((plan) => {
          const action = actionFor(plan);
          const current = plan.code === currentCode;
          const price = priceOf(plan);
          const quote = upgradeOf(plan);

          return (
            <StaggerItem key={plan.code} className="h-full">
              <motion.article
                whileHover={price !== null ? { y: -4 } : undefined}
                transition={SPRING}
                className={cn(
                  "hover:shadow-card relative flex h-full flex-col overflow-hidden rounded-[22px] border p-5.5 transition-shadow duration-300",
                  current ? "brand-hero border-0 text-white *:relative" : "bg-white shadow-xs",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[16px] font-bold">{plan.name}</h3>
                  {current && (
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">Your plan</span>
                  )}
                  {!current && plan.code === openCode && (
                    <span className="bg-warn-50 text-warn rounded-full px-2 py-0.5 text-[11px] font-bold">Ordered</span>
                  )}
                </div>
                <p className={cn("mt-0.5 text-[12.5px]", current ? "text-white/70" : "text-muted-foreground")}>
                  {plan.seats === 1 ? "For one recruiter" : `For a team of up to ${plan.seats}`}
                </p>
                <p className="mt-4">
                  {price === null ? (
                    <span className={cn("text-xl font-extrabold", current ? "text-white/80" : "text-muted-foreground")}>
                      To be confirmed
                    </span>
                  ) : (
                    <>
                      <span className="text-[26px] font-extrabold tracking-[-0.04em] tabular-nums">
                        {formatNairaFull(price)}
                      </span>
                      <span
                        className={cn("text-[13px] font-semibold", current ? "text-white/70" : "text-muted-foreground")}
                      >
                        {" "}
                        / {per}
                      </span>
                    </>
                  )}
                </p>
                {periodOf(period).cheaperThan && price !== null && plan.discount_percent > 0 && (
                  <p className={cn("mt-1 text-xs font-bold", current ? "text-brand-300" : "text-success")}>
                    {plan.discount_percent}% less than paying {periodOf(period).cheaperThan}
                  </p>
                )}
                {quote && (
                  <p className="text-primary mt-1 text-xs font-bold">Upgrade now for {formatNairaFull(quote.amount)}</p>
                )}
                <ul
                  className={cn(
                    "my-5 grid gap-2.25 text-[13px] [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4 [&_svg]:shrink-0",
                    current ? "[&_svg]:text-brand-300" : "text-ink-2 [&_svg]:text-primary",
                  )}
                >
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
                    <Check /> Unlocked CVs stay yours
                  </li>
                  <li>
                    <Clock /> Unused unlocks expire 12:00 AM Lagos time
                  </li>
                </ul>
                <Button
                  variant={current ? "white" : price !== null && !action.disabled ? "default" : "secondary"}
                  className="mt-auto w-full"
                  disabled={action.disabled}
                  onClick={() => setChoosing(plan)}
                >
                  {action.label}
                </Button>
              </motion.article>
            </StaggerItem>
          );
        })}
      </Stagger>

      <ConfirmDialog
        isOpen={!!choosing}
        onOpenChange={(open) => !open && setChoosing(null)}
        title={
          !choosing
            ? ""
            : upgradeOf(choosing)
              ? `Upgrade to ${choosing.name} for ${formatNairaFull(upgradeOf(choosing)!.amount)}?`
              : `Choose ${choosing.name} for ${formatNairaFull(priceOf(choosing) ?? 0)} a ${per}?`
        }
        description={
          choosing
            ? upgradeOf(choosing)
              ? `You pay the difference only. ${choosing.name} starts when we confirm your transfer and ends on the same date as your current plan.`
              : currentCode && choosing.code !== currentCode
                ? `${choosing.name} starts as soon as we confirm your transfer, and your current plan ends then. Days left on it aren't carried over.`
                : currentCode
                  ? "Your renewal starts the day your current plan ends, so there's no gap and no overlap."
                  : "We'll give you the account to transfer into and a reference. Your plan starts once we confirm the payment."
            : undefined
        }
        confirmLabel="Continue to payment"
        icon={Unlock}
        isLoading={subscribe.isPending}
        onConfirm={() => choosing && subscribe.mutate({ plan_code: choosing.code, period })}
      />
    </section>
  );
};
