"use client";

import { ArrowRight, Paperclip } from "lucide-react";
import Link from "next/link";
import { TransferArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { usePaymentSummary } from "@/hooks/use-payment-summary";
import { formatDateTime, formatNairaFull } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { formatWait, waitTone } from "@/lib/review";
import { cn } from "@/lib/utils";
import type { AdminPaymentItem } from "@/types/billing";
import type { PaginatedResponse } from "@/types/response";
import { ListCard } from "@/components/admin/ops/list-controls";

export const PaymentQueue = function () {
  const summary = usePaymentSummary();
  const { data } = useGetData<PaginatedResponse<AdminPaymentItem>>({
    url: `${API_ENDPOINTS.admin.payments}?limit=50`,
    staleTime: 15 * 1000,
  });
  const target = summary?.target_hours ?? 24;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Payments to confirm"
        description={
          <>Match each receipt to the transfer in the Prosperis account, oldest first. The target is {target} hours.</>
        }
      >
        <Link href="/admin/subscriptions" className="text-primary inline-flex items-center gap-1 text-sm font-semibold">
          All subscriptions <ArrowRight className="size-4" />
        </Link>
      </PageHeader>

      {!data ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : data.data.length === 0 ? (
        <EmptyState
          art={<TransferArt className="size-28" />}
          title="No receipts waiting"
          description="New receipts appear here as soon as a client uploads one, and you're notified."
        />
      ) : (
        <ListCard>
          <Stagger step={0.04} className="divide-y">
            {data.data.map((item) => (
              <StaggerItem key={item.id}>
                <Link
                  href={`/admin/payments/${item.id}`}
                  className="hover:bg-page grid gap-3 p-4 transition-colors sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-6 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold">{item.company.name}</p>
                    <p className="text-muted-foreground truncate text-sm">
                      {item.subscription.plan_name}{" "}
                      {item.subscription.is_upgrade ? "upgrade" : item.subscription.billing_period.toLowerCase()} ·{" "}
                      <span className="font-mono text-xs">{item.subscription.reference}</span> ·{" "}
                      {item.submitted_by?.name ?? item.submitted_by?.email ?? "Attached by an admin"}
                    </p>
                    <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
                      <Paperclip className="size-3.5" /> {item.file_name}
                      {item.source === "ADMIN_ATTACHED" && " · attached by an admin"}
                    </p>
                  </div>
                  <p className="text-lg font-extrabold tabular-nums">{formatNairaFull(item.subscription.amount)}</p>
                  <div className="text-xs sm:text-right">
                    <p className={cn("font-bold", waitTone(item.waiting_hours, target))}>
                      Waiting {formatWait(item.waiting_hours)}
                    </p>
                    <p className="text-muted-foreground">{formatDateTime(item.submitted_at)}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </ListCard>
      )}
    </div>
  );
};
