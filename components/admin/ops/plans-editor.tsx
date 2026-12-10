"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite } from "@/lib/admin-ops";
import { formatNairaFull } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminPlan } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { PageHeader } from "./list-controls";

type Draft = Omit<
  AdminPlan,
  | "code"
  | "active_subscriptions"
  | "updated_at"
  | "price"
  | "daily_price"
  | "weekly_price"
  | "seats"
  | "daily_unlocks"
  | "discount_percent"
  | "trial_days"
  | "trial_unlocks"
> & {
  price: string;
  daily_price: string;
  weekly_price: string;
  seats: string;
  daily_unlocks: string;
  discount_percent: string;
  trial_days: string;
  trial_unlocks: string;
};

const toDraft = (plan: AdminPlan): Draft => ({
  name: plan.name,
  is_active: plan.is_active,
  price: plan.price === null ? "" : String(plan.price),
  daily_price: plan.daily_price === null ? "" : String(plan.daily_price),
  weekly_price: plan.weekly_price === null ? "" : String(plan.weekly_price),
  seats: String(plan.seats),
  daily_unlocks: String(plan.daily_unlocks),
  discount_percent: String(plan.discount_percent),
  trial_days: String(plan.trial_days),
  trial_unlocks: String(plan.trial_unlocks),
});

const NumberField = function ({
  label,
  value,
  onChange,
  hint,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  prefix?: string;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <span className="bg-page focus-within:border-primary flex h-10 items-center gap-1.5 rounded-xl border px-3">
        {prefix && <span className="text-muted-foreground text-sm">{prefix}</span>}
        <input
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^\d.]/g, ""))}
          className="min-w-0 flex-1 bg-transparent text-sm tabular-nums outline-none"
        />
      </span>
      {hint && <span className="text-subtle text-xs">{hint}</span>}
    </label>
  );
};

const EditPlan = function ({ plan, onClose }: { plan: AdminPlan; onClose: () => void }) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(plan));
  const set = (key: keyof Draft) => (value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const save = useSubmitData<Record<string, unknown>, APIResponse<AdminPlan>>({
    url: API_ENDPOINTS.admin.plan(plan.code),
    method: "put",
    onSuccessMessage: `${plan.name} saved. New orders and renewals use it; current plans keep theirs.`,
    onSuccess: onClose,
  });

  return (
    <AppDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title={`Edit ${plan.name}`}
      description="A plan already bought keeps the terms it was bought on."
      isSubmitting={save.isPending}
      primaryAction={{
        label: "Save plan",
        isLoading: save.isPending,
        onClick: () =>
          save.mutate({
            name: draft.name.trim(),
            is_active: draft.is_active,
            price: draft.price === "" ? null : Number(draft.price),
            daily_price: draft.daily_price === "" ? null : Number(draft.daily_price),
            weekly_price: draft.weekly_price === "" ? null : Number(draft.weekly_price),
            seats: Number(draft.seats),
            daily_unlocks: Number(draft.daily_unlocks),
            discount_percent: Number(draft.discount_percent || 0),
            trial_days: Number(draft.trial_days || 0),
            trial_unlocks: Number(draft.trial_unlocks || 0),
          }),
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Name</span>
          <input
            value={draft.name}
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
            className="bg-page focus:border-primary h-10 rounded-xl border px-3 text-sm outline-none"
          />
        </label>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          <NumberField
            label="Price per month"
            prefix="₦"
            value={draft.price}
            onChange={set("price")}
            hint="Empty means not on sale yet"
          />
          <NumberField
            label="Discount %"
            value={draft.discount_percent}
            onChange={set("discount_percent")}
            hint="Off quarterly and yearly terms"
          />
          <NumberField
            label="Price per day"
            prefix="₦"
            value={draft.daily_price}
            onChange={set("daily_price")}
            hint="Empty means not offered"
          />
          <NumberField
            label="Price per week"
            prefix="₦"
            value={draft.weekly_price}
            onChange={set("weekly_price")}
            hint="Empty means not offered"
          />
          <NumberField label="Seats" value={draft.seats} onChange={set("seats")} />
          <NumberField label="Unlocks per day" value={draft.daily_unlocks} onChange={set("daily_unlocks")} />
          <NumberField label="Trial days" value={draft.trial_days} onChange={set("trial_days")} hint="0 = no trial" />
          <NumberField label="Trial unlocks" value={draft.trial_unlocks} onChange={set("trial_unlocks")} />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={draft.is_active}
            onChange={(event) => setDraft((current) => ({ ...current, is_active: event.target.checked }))}
            className="accent-primary size-4"
          />
          Offered to clients
        </label>
      </div>
    </AppDialog>
  );
};

export const PlansEditor = function () {
  const { user } = useSession();
  const [editing, setEditing] = useState<AdminPlan | null>(null);
  const { data } = useGetData<APIResponse<AdminPlan[]>>({ url: API_ENDPOINTS.admin.plans });
  const allowed = canWrite(user, "plans");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Plans & pricing"
        description="The four tiers clients can buy. Changes reach new orders and renewals only."
      />

      <Notice tone="brand">
        Quarterly and yearly prices are worked out from the monthly price, less the discount. Daily and weekly are sold
        only once you price them.
      </Notice>

      {!data ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <Stagger step={0.05} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {data.data.map((plan) => (
            <StaggerItem key={plan.code} className="grid content-start gap-3 rounded-2xl border bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-extrabold">{plan.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {!plan.is_active
                      ? "Hidden from clients"
                      : plan.price === null
                        ? "Not on sale until priced"
                        : "Offered"}
                  </p>
                </div>
                {allowed && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-lg"
                    aria-label={`Edit ${plan.name}`}
                    onClick={() => setEditing(plan)}
                  >
                    <Pencil />
                  </Button>
                )}
              </div>
              <p className="text-2xl font-extrabold tabular-nums">
                {plan.price === null ? <span className="text-warn">Price not set</span> : formatNairaFull(plan.price)}
                {plan.price !== null && <span className="text-muted-foreground text-sm font-medium"> /month</span>}
              </p>
              <ul className="text-ink-2 grid gap-1 text-sm">
                <li>
                  <b className="tabular-nums">{plan.daily_unlocks}</b> unlocks a day
                </li>
                <li>
                  <b className="tabular-nums">{plan.seats}</b> seat{plan.seats === 1 ? "" : "s"}
                </li>
                <li>{plan.discount_percent}% off quarterly and yearly</li>
                <li>
                  Daily {plan.daily_price === null ? "not offered" : formatNairaFull(plan.daily_price)} · weekly{" "}
                  {plan.weekly_price === null ? "not offered" : formatNairaFull(plan.weekly_price)}
                </li>
                <li>{plan.trial_days ? `${plan.trial_days}-day trial, ${plan.trial_unlocks} unlocks` : "No trial"}</li>
              </ul>
              <p className="text-subtle border-t pt-3 text-xs">
                {plan.active_subscriptions} compan{plan.active_subscriptions === 1 ? "y" : "ies"} on this plan
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {editing && <EditPlan key={editing.code} plan={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};
