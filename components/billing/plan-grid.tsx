"use client";

import { Check, Clock, Unlock, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatNairaFull } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Plan, PlanCode } from "@/types/billing";

interface Props {
  plans: Plan[];
  currentCode: PlanCode | null;
  openCode: PlanCode | null;
  canChoose: boolean;
  blockedReason: string | null;
}

export const PlanGrid = function ({ plans, currentCode, openCode, canChoose, blockedReason }: Props) {
  const [choosing, setChoosing] = useState<Plan | null>(null);

  const subscribe = useSubmitData<{ plan_code: PlanCode }>({
    url: API_ENDPOINTS.client.subscribe,
    onSuccessMessage: "Order created. Transfer the amount below and upload your receipt.",
    onSuccess: () => setChoosing(null),
  });

  const actionFor = (plan: Plan) => {
    if (!plan.available) return { label: "Price coming soon", disabled: true };
    if (plan.code === openCode) return { label: "Awaiting your payment", disabled: true };
    if (plan.code === currentCode) return { label: "Renew this plan", disabled: !canChoose };
    return { label: currentCode ? `Switch to ${plan.name}` : `Choose ${plan.name}`, disabled: !canChoose };
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">Plans</h2>
          <p className="text-muted-foreground text-sm">
            Monthly, paid by bank transfer. Unlocks are shared by your whole team.
          </p>
        </div>
        {blockedReason && <p className="text-muted-foreground text-xs font-semibold">{blockedReason}</p>}
      </div>

      <Stagger step={0.06} className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {plans.map((plan) => {
          const action = actionFor(plan);
          const current = plan.code === currentCode;

          return (
            <StaggerItem key={plan.code} className="h-full">
              <motion.article
                whileHover={plan.available ? { y: -3 } : undefined}
                transition={SPRING}
                className={cn(
                  "flex h-full flex-col rounded-2xl border bg-white p-5",
                  current && "border-primary ring-primary/15 ring-4",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold">{plan.name}</h3>
                  {current && (
                    <span className="bg-brand-50 text-brand-700 rounded-full px-2 py-0.5 text-[11px] font-bold">
                      Your plan
                    </span>
                  )}
                </div>
                <p className="mt-3">
                  {plan.price === null ? (
                    <span className="text-muted-foreground text-lg font-bold">To be confirmed</span>
                  ) : (
                    <>
                      <span className="text-2xl font-extrabold tracking-tight tabular-nums">
                        {formatNairaFull(plan.price)}
                      </span>
                      <span className="text-muted-foreground text-sm"> / month</span>
                    </>
                  )}
                </p>
                <ul className="text-ink-2 [&_svg]:text-primary my-4 grid gap-2 text-sm [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4">
                  <li>
                    <Unlock /> <b className="tabular-nums">{plan.daily_unlocks}</b> CV unlocks a day
                  </li>
                  <li>
                    <Users /> {plan.seats} team seat{plan.seats === 1 ? "" : "s"}
                  </li>
                  <li>
                    <Check /> Unlocked CVs stay yours
                  </li>
                  <li>
                    <Clock /> Unused unlocks reset at midnight
                  </li>
                </ul>
                <Button
                  variant={current || !plan.available ? "outline" : "default"}
                  className="mt-auto h-10 w-full rounded-xl"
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
        title={choosing ? `Choose ${choosing.name} for ${formatNairaFull(choosing.price ?? 0)} a month?` : ""}
        description={
          choosing
            ? currentCode && choosing.code !== currentCode
              ? `${choosing.name} starts as soon as we confirm your transfer, and your current plan ends then. Days left on it aren't carried over.`
              : currentCode
                ? "Your renewal starts the day your current plan ends, so there's no gap and no overlap."
                : "We'll give you the account to transfer into and a reference. Your plan starts once we confirm the payment."
            : undefined
        }
        confirmLabel="Continue to payment"
        icon={Unlock}
        iconClassName="text-primary"
        isLoading={subscribe.isPending}
        onConfirm={() => choosing && subscribe.mutate({ plan_code: choosing.code })}
      />
    </section>
  );
};
