"use client";

import { ArrowLeft, Search, Receipt } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate, formatNairaFull, SUBSCRIPTION_STATUS } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminSubscriptionListItem, SubscriptionStatus } from "@/types/billing";
import type { PaginatedResponse } from "@/types/response";
import { ListCard } from "@/components/admin/ops/list-controls";

const FILTERS: (SubscriptionStatus | "ALL")[] = [
  "ALL",
  "AWAITING_PAYMENT",
  "PAYMENT_REVIEW",
  "ACTIVE",
  "EXPIRED",
  "CANCELLED",
];

export const SubscriptionList = function () {
  const [status, setStatus] = useState<SubscriptionStatus | "ALL">("ALL");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const params = new URLSearchParams({ page: String(page), limit: "25" });
  if (status !== "ALL") params.set("status", status);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminSubscriptionListItem>>({
    url: `${API_ENDPOINTS.admin.subscriptions}?${params}`,
    staleTime: 15 * 1000,
  });

  return (
    <div className="grid gap-5">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit rounded-lg">
        <Link href="/admin/payments">
          <ArrowLeft /> Payments
        </Link>
      </Button>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Subscriptions</h1>
          <p className="text-muted-foreground mt-1">
            Every order and plan. Open one to attach a receipt that came by email or WhatsApp.
          </p>
        </div>
        <label className="focus-within:border-primary flex h-10 w-full items-center gap-2 rounded-xl border bg-white px-3 sm:w-72">
          <Search className="text-subtle size-4" />
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Company or SUB reference"
            aria-label="Search subscriptions"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={cn(
              "h-8 shrink-0 rounded-full border px-3 text-xs font-semibold transition-colors",
              status === value ? "border-primary bg-primary text-white" : "hover:border-brand-600/40 bg-white",
            )}
          >
            {value === "ALL" ? "All" : SUBSCRIPTION_STATUS[value].label}
          </button>
        ))}
      </div>

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState icon={Receipt} title="Nothing matches" description="Try another status or search." />
      ) : (
        <>
          <ListCard>
            <Stagger key={`${status}-${search}-${page}`} step={0.03} className="divide-y">
              {data.data.map((entry) => {
                const style = SUBSCRIPTION_STATUS[entry.status];
                return (
                  <StaggerItem key={entry.reference}>
                    <Link
                      href={`/admin/subscriptions/${entry.reference}`}
                      className="hover:bg-page grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 transition-colors sm:grid-cols-[minmax(0,1fr)_120px_170px_auto] sm:px-5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold">{entry.company.name}</p>
                        <p className="text-muted-foreground text-xs">
                          <span className="font-mono">{entry.reference}</span> · {entry.plan_name}
                        </p>
                      </div>
                      <p className="order-last col-span-2 text-sm font-semibold tabular-nums sm:order-none sm:col-span-1">
                        {formatNairaFull(entry.amount)}
                      </p>
                      <p className="text-muted-foreground hidden text-xs sm:block">
                        {entry.starts_at
                          ? `${formatDate(entry.starts_at, false)} – ${formatDate(entry.ends_at)}`
                          : `Ordered ${formatDate(entry.created_at)}`}
                      </p>
                      <span
                        className={cn(
                          "inline-flex h-6 items-center gap-1.5 justify-self-end rounded-full px-2.5 text-xs font-semibold whitespace-nowrap",
                          style.box,
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", style.dot)} />
                        {style.label}
                      </span>
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </ListCard>
          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="text-muted-foreground tabular-nums">
                Page {data.page} of {data.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                disabled={page >= data.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
