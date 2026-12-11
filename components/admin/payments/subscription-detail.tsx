"use client";

import { ArrowRight, Gauge, History } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { AppDropzone } from "@/components/shared/app-dropzone";
import { Card } from "@/components/ui/card";
import { CardHead } from "@/components/shared/card-head";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero } from "@/components/admin/ops/list-controls";
import { CompanyTile } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite } from "@/lib/admin-ops";
import { formatDate, formatNairaFull, periodOf, RECEIPT_MAX_BYTES, RECEIPT_TYPES } from "@/lib/billing";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { showToast } from "@/lib/show-toast";
import type { AdminSubscriptionDetail as Detail } from "@/types/billing";
import type { APIResponse } from "@/types/response";
import { SubscriptionAdjust } from "./subscription-adjust";
import { PaymentHistory, SubscriptionFacts } from "./subscription-panel";

const Tile = function ({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="bg-page rounded-[14px] border p-3">
      <p className="text-muted-foreground text-[11.5px] font-semibold">{label}</p>
      <p className="mt-0.5 text-lg font-extrabold tabular-nums">{value}</p>
      {sub && <p className="text-muted-foreground text-[11.5px]">{sub}</p>}
    </div>
  );
};

const UsageCard = function ({ detail }: { detail: Detail }) {
  const { usage, subscription } = detail;
  if (usage.days_used === null) {
    return (
      <Card className="gap-0 p-5">
        <CardHead
          title={
            <>
              <Gauge className="text-primary" /> Use of this plan
            </>
          }
          sub="Shows once the plan has started"
        />
        <p className="text-muted-foreground mt-3 text-[13px]">
          {subscription.starts_at
            ? `It starts on ${formatDate(subscription.starts_at)}.`
            : "It starts when the payment is confirmed."}
        </p>
      </Card>
    );
  }
  const pace = usage.per_day === null ? 0 : (usage.per_day / subscription.daily_unlocks) * 100;
  const elapsed = usage.days_total ? (usage.days_used / usage.days_total) * 100 : 0;
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Gauge className="text-primary" /> Use of this plan
          </>
        }
        sub="Unlocks made on this order"
      />
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <Tile
          label="Unlocks"
          value={formatCount(usage.unlocks)}
          sub={`${formatCount(usage.candidates)} different CVs`}
        />
        <Tile label="A day on average" value={usage.per_day ?? 0} sub={`of ${subscription.daily_unlocks} allowed`} />
        <Tile label="Days used" value={usage.days_used} sub={usage.days_total ? `of ${usage.days_total}` : undefined} />
      </div>
      <div className="mt-4 grid gap-3 text-[12.5px]">
        <div>
          <p className="flex justify-between gap-3">
            <span className="text-muted-foreground">Daily allowance used, on average</span>
            <b className="tabular-nums">{Math.round(pace)}%</b>
          </p>
          <Meter value={pace} label="Share of the daily allowance used on average" className="mt-1.5" />
        </div>
        <div>
          <p className="flex justify-between gap-3">
            <span className="text-muted-foreground">Period gone</span>
            <b className="tabular-nums">{Math.round(elapsed)}%</b>
          </p>
          <Meter
            value={elapsed}
            delay={0.05}
            label="Share of the period gone"
            className="mt-1.5"
            fillClassName="bg-chart-3"
          />
        </div>
      </div>
      {usage.unlocks === 0 && <p className="text-muted-foreground mt-4 text-[13px]">No unlocks on this order yet.</p>}
      {usage.unlocks > 0 && usage.weekly.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[13px] font-bold">Unlocks per week</p>
          <StackedBars
            height={130}
            tickEvery={3}
            labels={usage.weekly.map((week) => formatDate(week.week_start, false))}
            series={[{ name: "Unlocks", color: "var(--chart-1)", values: usage.weekly.map((week) => week.count) }]}
            ariaLabel="Unlocks on this order each week, last 12 weeks"
          />
        </div>
      )}
      {usage.members.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[13px] font-bold">By teammate</p>
          <ul className="grid gap-2.5">
            {usage.members.map((member, index) => (
              <li key={`${member.name}-${index}`} className="text-[12.5px]">
                <p className="flex justify-between gap-3">
                  <span className="min-w-0 truncate font-semibold">{member.name}</span>
                  <b className="tabular-nums">{member.count}</b>
                </p>
                <Meter
                  value={(member.count / usage.members[0].count) * 100}
                  delay={index * 0.05}
                  label={`${member.count} unlocks`}
                  className="mt-1"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};

const OtherOrdersCard = function ({ detail }: { detail: Detail }) {
  if (detail.other_orders.length === 0) return null;
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <History className="text-primary" /> Other orders from {detail.company.name}
          </>
        }
        sub="Newest first"
      />
      <ul className="mt-3 grid divide-y">
        {detail.other_orders.map((order) => (
          <li key={order.reference}>
            <Link
              href={`/admin/subscriptions/${order.reference}`}
              className="hover:bg-page -mx-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-2.5"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">
                  {order.plan_name} {periodOf(order.billing_period).label.toLowerCase()}
                </span>
                <span className="text-muted-foreground block text-[11.5px]">
                  <span className="font-mono">{order.reference}</span> ·{" "}
                  {order.starts_at
                    ? `${formatDate(order.starts_at, false)} – ${formatDate(order.ends_at)}`
                    : `Ordered ${formatDate(order.created_at)}`}
                </span>
              </span>
              <b className="text-[13px] tabular-nums">{formatNairaFull(order.amount)}</b>
              <StatusBadge kind="subscription" status={order.status} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export const SubscriptionDetail = function ({ reference }: { reference: string }) {
  const { user } = useSession();
  const [note, setNote] = useState("");
  const { data, error } = useGetData<APIResponse<Detail>>({
    url: API_ENDPOINTS.admin.subscription(reference),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;

  const attach = useSubmitData<FormData>({
    url: API_ENDPOINTS.admin.attachReceipt(reference),
    onSuccessMessage: "Receipt attached. It's now in the payments queue.",
    onSuccess: () => setNote(""),
  });

  const back = <BackLink href="/admin/subscriptions" label="Subscriptions" />;

  if (error) {
    return (
      <div className="grid gap-4">
        {back}
        <Notice tone="danger">{error.message}</Notice>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="grid gap-4">
        {back}
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const status = detail.subscription.status;
  const canAttach = canWrite(user, "billing") && (status === "AWAITING_PAYMENT" || status === "PAYMENT_REVIEW");
  const pending = detail.payments.find((payment) => payment.status === "PENDING");

  const { subscription } = detail;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<CompanyTile name={detail.company.name} size="lg" />}
        title={<span className="font-mono">{subscription.reference}</span>}
        badge={<StatusBadge kind="subscription" status={subscription.status} />}
        sub={
          <>
            <Link href={`/admin/companies/${detail.company.id}`} className="hover:text-primary font-semibold">
              {detail.company.name}
            </Link>{" "}
            · {subscription.plan_name}{" "}
            {subscription.is_upgrade ? "upgrade" : periodOf(subscription.billing_period).label.toLowerCase()}
          </>
        }
        facts={[
          ["Amount", formatNairaFull(subscription.amount)],
          [
            "Allowance",
            `${subscription.daily_unlocks} a day · ${subscription.seats} seat${subscription.seats === 1 ? "" : "s"}`,
          ],
          ["Starts", subscription.starts_at ? formatDate(subscription.starts_at) : "On confirmation"],
          ["Ends", subscription.ends_at ? formatDate(subscription.ends_at) : "–"],
        ]}
      />
      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          {detail.subscription.suspended_reason && status === "SUSPENDED" && (
            <Notice tone="danger">Suspended with the company: {detail.subscription.suspended_reason}</Notice>
          )}
          {pending && (
            <Button asChild size="lg" className="w-fit">
              <Link href={`/admin/payments/${pending.id}`}>
                Review the pending receipt <ArrowRight />
              </Link>
            </Button>
          )}
          <UsageCard detail={detail} />
          <PaymentHistory detail={detail} />
          <OtherOrdersCard detail={detail} />
        </div>
        <div className={COLUMN}>
          <SubscriptionFacts detail={detail} />
          {canAttach && (
            <section className="bg-card grid gap-3 rounded-[18px] border p-4 shadow-xs sm:p-5">
              <div>
                <h2 className="text-[15px] font-bold">Attach a receipt</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  For a receipt the client sent by email or WhatsApp. It goes into the payments queue like an upload, so
                  every payment has a record.
                  {pending ? " It replaces the receipt waiting now." : ""}
                </p>
              </div>
              <AppDropzone
                accept={RECEIPT_TYPES}
                maxBytes={RECEIPT_MAX_BYTES}
                title={
                  <>
                    Drop the receipt here, or <span className="text-primary">browse</span>
                  </>
                }
                hint="PDF, JPG, PNG or WebP · Max 5 MB"
                isUploading={attach.isPending}
                onReject={(message) => showToast("error", message)}
                onFile={(file) => {
                  const form = new FormData();
                  form.append("file", file);
                  if (note.trim()) form.append("note", note.trim());
                  attach.mutate(form);
                }}
                className="py-7"
              />
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={500}
                aria-label="Note"
                placeholder="Where it came from, e.g. WhatsApp from the finance lead"
                className="bg-page focus:border-primary h-10.5 rounded-[11px] border px-3 text-sm outline-none"
              />
            </section>
          )}
          <SubscriptionAdjust detail={detail} />
        </div>
      </div>
    </div>
  );
};
