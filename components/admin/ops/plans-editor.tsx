"use client";

import { BadgeCheck, CalendarRange, Gauge, History, Info, Pencil, Tags, Unlock } from "lucide-react";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppInput } from "@/components/shared/app-input";
import { CardHead } from "@/components/shared/card-head";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge, type BadgeStyle } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, PLAN_COLOURS } from "@/lib/admin-ops";
import { formatDate, formatDateTime, formatNairaFull, periodOf } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminPlan, AdminPlansSummary, PlanChangeField } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, ListCard, PageHeader } from "./list-controls";

type PlanStats = AdminPlansSummary["plans"][number];

type Draft = Record<
  | "name"
  | "price"
  | "daily_price"
  | "weekly_price"
  | "seats"
  | "daily_unlocks"
  | "discount_percent"
  | "trial_days"
  | "trial_unlocks",
  string
> & { is_active: boolean };

const ON_SALE: BadgeStyle = { label: "On sale", box: "bg-success-50 text-success", dot: "bg-current" };
const UNPRICED: BadgeStyle = { label: "Not priced", box: "bg-warn-50 text-warn", dot: "bg-current" };
const HIDDEN: BadgeStyle = { label: "Hidden", box: "bg-line-2 text-muted-foreground", dot: "bg-current" };

const FIELD: Record<PlanChangeField, { label: string; money?: boolean; suffix?: string }> = {
  name: { label: "Name" },
  price_minor: { label: "Monthly price", money: true },
  daily_price_minor: { label: "Daily price", money: true },
  weekly_price_minor: { label: "Weekly price", money: true },
  discount_bp: { label: "Discount", suffix: "%" },
  seats: { label: "Seats" },
  daily_unlocks: { label: "Unlocks a day" },
  trial_days: { label: "Trial days" },
  trial_unlocks: { label: "Trial unlocks" },
  is_active: { label: "Offered" },
};

const PLAN_GRID = "md:grid md:grid-cols-[minmax(0,1.2fr)_repeat(5,minmax(0,1fr))] md:items-center md:gap-3";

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

const badgeOf = (plan: AdminPlan) => (!plan.is_active ? HIDDEN : plan.price === null ? UNPRICED : ON_SALE);

const changeValue = (field: PlanChangeField, value: string | number | boolean | null) => {
  if (value === null) return "not offered";
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (FIELD[field].money) return formatNairaFull(Number(value));
  return `${value}${FIELD[field].suffix ?? ""}`;
};

const EditPlan = function ({ plan, onClose }: { plan: AdminPlan; onClose: () => void }) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(plan));
  const field = (key: Exclude<keyof Draft, "is_active" | "name">) => ({
    value: draft[key],
    inputMode: "decimal" as const,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setDraft((current) => ({ ...current, [key]: event.target.value.replace(/[^\d.]/g, "") })),
  });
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
      description="A plan already bought keeps the terms it was bought on. Every change is kept in the history."
      isSubmitting={save.isPending}
      primaryAction={{
        label: "Save plan",
        isLoading: save.isPending,
        disabled: !draft.name.trim() || !draft.seats || !draft.daily_unlocks,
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
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <AppInput
          label="Name"
          value={draft.name}
          onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
        />
        <div>
          <p className="text-muted-foreground mb-2 text-[11px] font-bold tracking-wide uppercase">Prices</p>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
            <AppInput label="Per month (₦)" hint="Empty means not on sale yet" {...field("price")} />
            <AppInput label="Discount (%)" hint="Off quarterly and yearly terms" {...field("discount_percent")} />
            <AppInput label="Per day (₦)" hint="Empty means not offered" {...field("daily_price")} />
            <AppInput label="Per week (₦)" hint="Empty means not offered" {...field("weekly_price")} />
          </div>
        </div>
        <div>
          <p className="text-muted-foreground mb-2 text-[11px] font-bold tracking-wide uppercase">Allowance</p>
          <div className="grid grid-cols-2 gap-3">
            <AppInput label="Seats" {...field("seats")} />
            <AppInput label="Unlocks a day" {...field("daily_unlocks")} />
            <AppInput label="Trial days (0 for none)" {...field("trial_days")} />
            <AppInput label="Trial unlocks" {...field("trial_unlocks")} />
          </div>
        </div>
        <label className="bg-page flex items-center justify-between gap-3 rounded-[14px] border p-3">
          <span>
            <span className="block text-sm font-semibold">Offered to clients</span>
            <span className="text-muted-foreground block text-xs">Off hides it from the plans page and checkout</span>
          </span>
          <Switch
            checked={draft.is_active}
            onCheckedChange={(checked) => setDraft((current) => ({ ...current, is_active: checked }))}
          />
        </label>
      </div>
    </AppDialog>
  );
};

const PlanCard = function ({
  plan,
  stats,
  colour,
  allowed,
  recentDays,
  onEdit,
}: {
  plan: AdminPlan;
  stats?: PlanStats;
  colour: string;
  allowed: boolean;
  recentDays?: number;
  onEdit: () => void;
}) {
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex items-start justify-between gap-3 p-5 pb-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[15px] font-extrabold">
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: colour }} />
            {plan.name}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums">
            {plan.price === null ? (
              <span className="text-warn text-lg">Price not set</span>
            ) : (
              <>
                {formatNairaFull(plan.price)}
                <span className="text-muted-foreground text-sm font-medium"> /month</span>
              </>
            )}
          </p>
        </div>
        <StatusBadge kind="custom" style={badgeOf(plan)} />
      </div>
      <ul className="text-ink-2 grid gap-1.5 px-5 text-[13px]">
        <li className="flex items-center gap-2">
          <Unlock className="text-subtle size-3.5" /> <b className="tabular-nums">{plan.daily_unlocks}</b> unlocks a day
        </li>
        <li className="flex items-center gap-2">
          <BadgeCheck className="text-subtle size-3.5" /> <b className="tabular-nums">{plan.seats}</b> seat
          {plan.seats === 1 ? "" : "s"} · {plan.discount_percent}% off longer terms
        </li>
        <li className="flex items-center gap-2">
          <CalendarRange className="text-subtle size-3.5" />
          {plan.trial_days ? `${plan.trial_days}-day trial, ${plan.trial_unlocks} unlocks` : "No trial"}
        </li>
      </ul>
      {stats ? (
        <div className="mt-4 grid gap-3 border-t px-5 py-4 text-[12.5px]">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-muted-foreground">Live now</p>
              <p className="text-lg font-extrabold tabular-nums">{formatCount(stats.live)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Paid, {recentDays} days</p>
              <p className="text-lg font-extrabold tabular-nums">{formatNairaFull(stats.paid_30d.amount)}</p>
            </div>
          </div>
          {stats.live_by_term.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {stats.live_by_term.map((row) => (
                <span key={row.term} className="bg-page rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                  {periodOf(row.term).label} <span className="text-muted-foreground tabular-nums">{row.count}</span>
                </span>
              ))}
            </div>
          )}
          <div>
            <p className="flex justify-between gap-3">
              <span className="text-muted-foreground">Allowance used, {recentDays} days</span>
              <b className="tabular-nums">{stats.allowance_used === null ? "No data" : `${stats.allowance_used}%`}</b>
            </p>
            <Meter
              value={stats.allowance_used ?? 0}
              label={`${plan.name} allowance used`}
              className="mt-1.5"
              fillClassName="bg-chart-3"
            />
          </div>
        </div>
      ) : (
        <Skeleton className="m-5 h-24 rounded-[14px]" />
      )}
      {allowed && (
        <div className="bg-page mt-auto flex items-center justify-between gap-3 border-t px-5 py-3">
          <span className="text-subtle text-[11.5px]">Updated {formatDate(plan.updated_at, false)}</span>
          <Button size="sm" variant="secondary" onClick={onEdit}>
            <Pencil /> Edit
          </Button>
        </div>
      )}
    </Card>
  );
};

const PriceGrid = function ({ summary }: { summary: AdminPlansSummary }) {
  const terms = summary.plans[0]?.prices.map((row) => row.term) ?? [];
  return (
    <ListCard>
      <div className="p-5 pb-3">
        <CardHead
          title={
            <>
              <Tags className="text-primary" /> What clients pay
            </>
          }
          sub="Every term, as checkout prices it today"
        />
      </div>
      <div
        className={cn(
          "text-muted-foreground bg-page hidden border-y px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
          PLAN_GRID,
        )}
      >
        <span>Plan</span>
        {terms.map((term) => (
          <span key={term} className="text-right">
            {periodOf(term).label}
          </span>
        ))}
      </div>
      <div className="divide-y max-md:border-t">
        {summary.plans.map((plan, index) => (
          <div key={plan.code} className={cn("px-5 py-3", PLAN_GRID)}>
            <p className="flex items-center gap-2 text-[13.5px] font-bold">
              <span
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ background: PLAN_COLOURS[index % PLAN_COLOURS.length] }}
              />
              {plan.name}
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[12.5px] sm:grid-cols-3 md:contents">
              {plan.prices.map((row) => (
                <div key={row.term} className="flex justify-between gap-2 md:block md:text-right">
                  <dt className="text-muted-foreground md:hidden">{periodOf(row.term).label}</dt>
                  <dd className={cn("tabular-nums", row.price === null ? "text-subtle" : "font-semibold")}>
                    {row.price === null ? "Not offered" : formatNairaFull(row.price)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </ListCard>
  );
};

const RulesCard = function () {
  const rules = [
    "Quarterly and yearly are the monthly price over the term, less the plan's discount.",
    "Daily and weekly go on sale only once they have a price.",
    "A plan without a monthly price can't be bought.",
    "A change reaches new orders and renewals; plans already bought keep their terms.",
  ];
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Info className="text-primary" /> How pricing works
          </>
        }
      />
      <ul className="text-ink-2 mt-3 grid gap-2 text-[13px]">
        {rules.map((line) => (
          <li key={line} className="flex gap-2">
            <span className="bg-primary mt-1.75 size-1.5 shrink-0 rounded-full" /> {line}
          </li>
        ))}
      </ul>
    </Card>
  );
};

const PaidCard = function ({ summary }: { summary: AdminPlansSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Paid per week, by plan" sub="Confirmed orders, last 12 weeks" />
      <div className="mt-4">
        <StackedBars
          height={150}
          tickEvery={3}
          labels={summary.weekly.map((week) => formatDate(week.week_start, false))}
          series={summary.plans.map((plan, index) => ({
            name: plan.name,
            color: PLAN_COLOURS[index % PLAN_COLOURS.length],
            values: summary.weekly.map((week) => week.by_plan[plan.code] ?? 0),
          }))}
          ariaLabel="Money confirmed each week by plan, last 12 weeks"
        />
      </div>
    </Card>
  );
};

const HistoryCard = function ({ summary }: { summary: AdminPlansSummary }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <History className="text-primary" /> Change history
          </>
        }
        sub="Every edit to a plan, newest first"
      />
      {summary.changes.length ? (
        <ol className="mt-3 grid gap-3.5">
          {summary.changes.map((change) => (
            <li key={change.id} className="text-[13px]">
              <p>
                <b>{change.by ?? "An admin"}</b> changed <b>{change.plan}</b>
              </p>
              <ul className="text-ink-2 mt-1 grid gap-0.5 text-[12px]">
                {(Object.keys(change.changes) as PlanChangeField[]).map((key) => {
                  const [before, after] = change.changes[key] ?? [null, null];
                  return (
                    <li key={key}>
                      {FIELD[key].label}: <span className="text-subtle line-through">{changeValue(key, before)}</span> →{" "}
                      <span className="font-semibold">{changeValue(key, after)}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="text-subtle mt-0.5 text-[11.5px]">{formatDateTime(change.at)}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">No edits recorded yet. They appear here from now on.</p>
      )}
    </Card>
  );
};

const Stats = function ({ summary }: { summary: AdminPlansSummary }) {
  const unlocks = summary.plans.reduce((sum, plan) => sum + plan.unlocks_30d, 0);
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="On sale"
        icon={Tags}
        display={`${summary.counts.on_sale} of ${summary.counts.plans}`}
        footer="Offered and priced"
      />
      <StatCard
        label="Live plans"
        icon={CalendarRange}
        tone="info"
        value={summary.counts.live}
        footer="Running today"
      />
      <StatCard
        label={`Paid, ${summary.recent_days} days`}
        icon={BadgeCheck}
        tone="violet"
        display={formatNairaFull(summary.paid_30d)}
        spark={summary.weekly.map((week) => Object.values(week.by_plan).reduce((sum, value) => sum + value, 0))}
        footer="Confirmed orders"
      />
      <StatCard
        label={`Unlocks, ${summary.recent_days} days`}
        icon={Gauge}
        tone="amber"
        value={unlocks}
        footer="Across every plan"
      />
    </Stagger>
  );
};

export const PlansEditor = function () {
  const { user } = useSession();
  const [editing, setEditing] = useState<AdminPlan | null>(null);
  const { data } = useGetData<APIResponse<AdminPlan[]>>({ url: API_ENDPOINTS.admin.plans });
  const { data: summaryData } = useGetData<APIResponse<AdminPlansSummary>>({
    url: API_ENDPOINTS.admin.plansSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const allowed = canWrite(user, "plans");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Plans & pricing"
        description="The tiers clients can buy, what each costs on every term, and how they're used. Changes reach new orders and renewals only."
      />

      {summary ? (
        <Stats summary={summary} />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-[18px]" />
          ))}
        </div>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          {!data ? (
            <Skeleton className="h-96 rounded-[18px]" />
          ) : (
            <Stagger step={0.05} className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
              {data.data.map((plan, index) => (
                <StaggerItem key={plan.code} className="grid">
                  <PlanCard
                    plan={plan}
                    stats={summary?.plans.find((row) => row.code === plan.code)}
                    colour={PLAN_COLOURS[index % PLAN_COLOURS.length]}
                    allowed={allowed}
                    recentDays={summary?.recent_days}
                    onEdit={() => setEditing(plan)}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          )}
          {summary ? <PriceGrid summary={summary} /> : <Skeleton className="h-56 rounded-[18px]" />}
        </div>

        <div className={COLUMN}>
          <RulesCard />
          {summary ? (
            <>
              <PaidCard summary={summary} />
              <HistoryCard summary={summary} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>

      {editing && <EditPlan key={editing.code} plan={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};
