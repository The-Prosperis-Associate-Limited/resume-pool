"use client";

import { ArrowRight, BadgeCheck, Check, Clock, Landmark, Paperclip, Timer, Undo2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { TransferArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { CompanyTile } from "@/components/shared/initials-avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge, type BadgeStyle } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate, formatDateTime, formatNairaFull } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { formatWait, waitTone } from "@/lib/review";
import { cn } from "@/lib/utils";
import type { AdminPaymentItem, AdminPaymentOverview, AdminPaymentShow } from "@/types/billing";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { COLUMN, DETAIL_GRID, ListCard, PageHeader, SearchBox, useDebouncedSearch } from "../ops/list-controls";

const REPLACED: BadgeStyle = { label: "Replaced", box: "bg-line-2 text-subtle", dot: "bg-current" };
const RETURNED: BadgeStyle = { label: "Returned", box: "bg-danger-50 text-destructive", dot: "bg-current" };

const ROW_GRID = "md:grid md:grid-cols-[minmax(0,1.7fr)_7.5rem_minmax(0,1.3fr)_7rem] md:items-center md:gap-4";

const hours = (value: number) =>
  value < 1 ? "<1h" : value < 48 ? `${Math.round(value)}h` : `${Math.round(value / 24)}d`;

const planLine = (item: AdminPaymentItem) =>
  `${item.subscription.plan_name} ${item.subscription.is_upgrade ? "upgrade" : item.subscription.billing_period.toLowerCase()}`;

const State = function ({ item, target }: { item: AdminPaymentItem; target: number }) {
  if (item.status === "PENDING") {
    return (
      <>
        <StatusBadge kind="payment" status="PENDING" className="w-fit" />
        <p className={cn("text-xs font-semibold md:mt-1", waitTone(item.waiting_hours, target))}>
          Waiting {formatWait(item.waiting_hours)}
        </p>
      </>
    );
  }
  return (
    <>
      {item.status === "CONFIRMED" ? (
        <StatusBadge kind="payment" status="CONFIRMED" className="w-fit" />
      ) : (
        <StatusBadge kind="custom" style={item.replaced ? REPLACED : RETURNED} className="w-fit" />
      )}
      <p className="text-muted-foreground min-w-0 truncate text-xs md:mt-1">
        {item.replaced
          ? "A newer receipt came in"
          : `${item.reviewed_by ?? "An admin"}${item.decision_hours !== null ? ` · in ${hours(item.decision_hours)}` : ""}`}
      </p>
    </>
  );
};

const PaymentRow = function ({ item, target }: { item: AdminPaymentItem; target: number }) {
  return (
    <Link
      href={`/admin/payments/${item.id}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <CompanyTile name={item.company.name} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-bold">{item.company.name}</p>
          <p className="text-muted-foreground truncate text-xs">
            {planLine(item)} · <span className="font-mono">{item.subscription.reference}</span>
          </p>
          <p className="text-subtle mt-0.5 flex min-w-0 items-center gap-1 text-[11.5px]">
            <Paperclip className="size-3 shrink-0" />
            <span className="truncate">
              {item.file_name}
              {item.source === "ADMIN_ATTACHED" && " · attached by an admin"}
            </span>
          </p>
        </div>
      </div>
      <p className="mt-2 text-[15px] font-extrabold tabular-nums md:mt-0">
        {formatNairaFull(item.subscription.amount)}
      </p>
      <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 md:mt-0 md:block">
        <State item={item} target={target} />
      </div>
      <p className="text-muted-foreground mt-1.5 text-xs md:mt-0">{formatDateTime(item.submitted_at)}</p>
    </Link>
  );
};

const Stats = function ({ overview }: { overview: AdminPaymentOverview }) {
  const target = overview.target_hours;
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="To confirm"
        icon={Landmark}
        value={overview.pending}
        footer={overview.pending ? `${formatNairaFull(overview.waiting_amount)} waiting` : "Nothing waiting"}
      />
      <StatCard
        label="Oldest waiting"
        icon={Clock}
        tone={overview.overdue ? "rose" : "amber"}
        display={overview.oldest_waiting_hours === null ? "None" : formatWait(overview.oldest_waiting_hours)}
        footer={overview.overdue ? `${overview.overdue} past the ${target}h target` : `Target ${target} hours`}
      />
      <StatCard
        label={`Confirmed, ${overview.recent_days} days`}
        icon={BadgeCheck}
        tone="info"
        value={overview.confirmed_30d.count}
        spark={overview.weekly.map((week) => week.confirmed)}
        footer={`${formatNairaFull(overview.confirmed_30d.amount)} · ${overview.returned_30d} returned`}
      />
      <StatCard
        label="Time to decide"
        icon={Timer}
        tone="violet"
        display={overview.median_hours === null ? "No data" : hours(overview.median_hours)}
        footer={
          overview.within_target === null
            ? `No decisions in ${overview.recent_days} days`
            : `Median · ${overview.within_target}% within ${target}h`
        }
      />
    </Stagger>
  );
};

const ChecksCard = function () {
  const checks = [
    "The amount has landed in the Prosperis account",
    "The narration carries the order reference",
    "The sender looks like the ordering company",
    "The receipt is readable and not edited",
  ];
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <BadgeCheck className="text-primary" /> Before you confirm
          </>
        }
        sub="Confirming starts the plan and emails the team"
      />
      <ul className="mt-4 grid gap-2 text-[13px]">
        {checks.map((line) => (
          <li key={line} className="flex gap-2">
            <Check className="text-success mt-0.5 size-3.5 shrink-0" /> {line}
          </li>
        ))}
      </ul>
      <Link
        href="/admin/subscriptions"
        className="text-primary mt-4 inline-flex items-center gap-1 text-[13px] font-semibold"
      >
        All subscriptions <ArrowRight className="size-3.5" />
      </Link>
    </Card>
  );
};

const ReasonsCard = function ({ overview }: { overview: AdminPaymentOverview }) {
  const top = overview.reasons[0]?.count ?? 0;
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Undo2 className="text-primary" /> Why receipts went back
          </>
        }
        sub={`Last ${overview.recent_days} days`}
      />
      {overview.reasons.length ? (
        <ul className="mt-4 grid gap-3">
          {overview.reasons.map((row, index) => (
            <li key={row.reason}>
              <p className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-ink-2 line-clamp-2 min-w-0">{row.reason}</span>
                <b className="shrink-0 tabular-nums">{row.count}</b>
              </p>
              <Meter
                value={(row.count / top) * 100}
                delay={index * 0.05}
                label={`${row.count} returned`}
                className="mt-1.5"
                fillClassName="bg-destructive"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">
          No receipts returned in the last {overview.recent_days} days.
        </p>
      )}
    </Card>
  );
};

const WeeklyCard = function ({ overview }: { overview: AdminPaymentOverview }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Decisions per week" sub="Last 12 weeks" />
      <div className="mt-4">
        <StackedBars
          height={140}
          tickEvery={3}
          labels={overview.weekly.map((week) => formatDate(week.week_start, false))}
          series={[
            { name: "Confirmed", color: "var(--chart-1)", values: overview.weekly.map((week) => week.confirmed) },
            { name: "Returned", color: "var(--chart-5)", values: overview.weekly.map((week) => week.returned) },
          ]}
          ariaLabel="Receipts confirmed and returned each week, last 12 weeks"
        />
      </div>
    </Card>
  );
};

const EMPTY: Record<AdminPaymentShow, { title: string; description: string }> = {
  PENDING: {
    title: "No receipts waiting",
    description: "New receipts appear here as soon as a client uploads one, and you're notified.",
  },
  CONFIRMED: { title: "No confirmed payments", description: "Confirmed receipts are listed here, newest first." },
  RETURNED: { title: "No returned receipts", description: "Receipts sent back to a client are listed here." },
  ALL: { title: "No receipts yet", description: "Receipts appear here once a client uploads one." },
};

export const PaymentQueue = function () {
  const [show, setShow] = useState<AdminPaymentShow>("PENDING");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", show });
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminPaymentItem>>({
    url: `${API_ENDPOINTS.admin.payments}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: overviewData } = useGetData<APIResponse<AdminPaymentOverview>>({
    url: API_ENDPOINTS.admin.paymentOverview,
    staleTime: 30 * 1000,
  });
  const overview = overviewData?.data;
  const counts = overview?.counts;
  const target = overview?.target_hours ?? 24;
  const empty = search ? { title: "No receipts match", description: "Try another reference or company." } : EMPTY[show];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Payments"
        description={`Match each receipt to the transfer in the Prosperis account, oldest first. The target is ${target} hours.`}
      />

      {overview ? (
        <Stats overview={overview} />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-[18px]" />
          ))}
        </div>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchBox value={typed} onChange={setTyped} placeholder="Reference, company or file" />
            <AppTabs<AdminPaymentShow>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={[
                { value: "PENDING", label: "To confirm", count: counts?.pending },
                { value: "CONFIRMED", label: "Confirmed", count: counts?.confirmed },
                { value: "RETURNED", label: "Returned", count: counts?.returned },
                { value: "ALL", label: "All", count: counts?.all },
              ]}
              value={show}
              onValueChange={(value) => {
                setShow(value);
                setPage(1);
              }}
            />
          </div>

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState art={<TransferArt className="size-28" />} title={empty.title} description={empty.description} />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Company and order</span>
                  <span>Amount</span>
                  <span>State</span>
                  <span>Uploaded</span>
                </div>
                <Stagger key={`${show}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((item) => (
                    <StaggerItem key={item.id}>
                      <PaymentRow item={item} target={target} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </ListCard>
              <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
            </>
          )}
        </div>

        <div className={COLUMN}>
          <ChecksCard />
          {overview ? (
            <>
              <WeeklyCard overview={overview} />
              <ReasonsCard overview={overview} />
            </>
          ) : (
            <Skeleton className="h-64 rounded-[18px]" />
          )}
        </div>
      </div>
    </div>
  );
};
