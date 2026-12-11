"use client";

import { AppTabs } from "@/components/shared/app-tabs";
import { PERIODS } from "@/lib/billing";
import type { BillingPeriod, Plan } from "@/types/billing";

interface Props {
  plans: Plan[];
  value: BillingPeriod;
  onChange: (period: BillingPeriod) => void;
}

// Only the terms at least one plan is priced for, so a tab never opens onto an empty grid.
export const PeriodPicker = function ({ plans, value, onChange }: Props) {
  const offered = PERIODS.filter((period) =>
    plans.some((plan) => plan.periods?.some((entry) => entry.period === period.value)),
  );

  if (offered.length < 2) return null;

  return (
    <div className="max-w-full scrollbar-none overflow-x-auto overflow-y-hidden">
      <AppTabs
        value={value}
        onValueChange={onChange}
        tabs={offered.map((period) => ({ value: period.value, label: period.label }))}
      />
    </div>
  );
};
