"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";
import { formatDate, formatDateTime, formatNairaFull, PAYMENT_STATUS, SUBSCRIPTION_STATUS } from "@/lib/billing";
import { cn } from "@/lib/utils";
import type { AdminSubscriptionDetail } from "@/types/billing";

const Pill = function ({ style }: { style: { label: string; box: string; dot: string } }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap",
        style.box,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
};

export const SubscriptionFacts = function ({ detail }: { detail: AdminSubscriptionDetail }) {
  const { subscription, company } = detail;

  const rows: [string, React.ReactNode][] = [
    [
      "Reference",
      <span key="v" className="font-mono">
        {subscription.reference}
      </span>,
    ],
    [
      "Plan",
      `${subscription.plan_name} · ${subscription.daily_unlocks}/day · ${subscription.seats} seat${subscription.seats === 1 ? "" : "s"}`,
    ],
    [
      "Amount due",
      <b key="v" className="tabular-nums">
        {formatNairaFull(subscription.amount)}
      </b>,
    ],
    ["Status", <Pill key="v" style={SUBSCRIPTION_STATUS[subscription.status]} />],
    ["Ordered", formatDateTime(subscription.created_at)],
    [
      "Period",
      subscription.starts_at
        ? `${formatDate(subscription.starts_at)} – ${formatDate(subscription.ends_at)}`
        : "Starts at confirmation",
    ],
    [
      "Current plan",
      company.current_plan
        ? `${company.current_plan.plan_name} until ${formatDate(company.current_plan.ends_at)}`
        : "None",
    ],
  ];

  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="font-extrabold">{company.name}</h2>
      <p
        className={cn(
          "mt-1 flex items-center gap-1.5 text-xs font-semibold",
          company.verified_at ? "text-brand-700" : "text-amber-700",
        )}
      >
        {company.verified_at ? <ShieldCheck className="size-3.5" /> : <ShieldAlert className="size-3.5" />}
        {company.verified_at ? `Verified via ${company.verified_email}` : "Company not verified"}
      </p>
      <dl className="mt-4 grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export const PaymentHistory = function ({
  detail,
  currentId,
}: {
  detail: AdminSubscriptionDetail;
  currentId?: string;
}) {
  if (detail.payments.length === 0) return null;

  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="mb-3 font-extrabold">Receipts on this order</h2>
      <ol className="grid gap-3">
        {detail.payments.map((payment) => (
          <li
            key={payment.id}
            className={cn("rounded-xl border p-3 text-sm", payment.id === currentId && "border-primary bg-brand-50/40")}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b className="min-w-0 truncate">{payment.file_name}</b>
              <Pill style={PAYMENT_STATUS[payment.status]} />
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              {payment.source === "ADMIN_ATTACHED" ? "Attached" : "Uploaded"} {formatDateTime(payment.submitted_at)}
              {payment.submitted_by ? ` by ${payment.submitted_by}` : ""}
              {payment.reviewed_by ? ` · reviewed by ${payment.reviewed_by}` : ""}
            </p>
            {payment.note && <p className="text-ink-2 mt-1.5 text-xs">“{payment.note}”</p>}
            {payment.rejected_reason && <p className="mt-1.5 text-xs text-rose-700">{payment.rejected_reason}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
};
