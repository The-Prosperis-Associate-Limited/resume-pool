"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AppDropzone } from "@/components/shared/app-dropzone";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero } from "@/components/admin/ops/list-controls";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite } from "@/lib/admin-ops";
import { formatDate, formatNairaFull, RECEIPT_MAX_BYTES, RECEIPT_TYPES } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { showToast } from "@/lib/show-toast";
import type { AdminSubscriptionDetail as Detail } from "@/types/billing";
import type { APIResponse } from "@/types/response";
import { SubscriptionAdjust } from "./subscription-adjust";
import { PaymentHistory, SubscriptionFacts } from "./subscription-panel";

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
        avatar={<InitialsAvatar name={detail.company.name} size="lg" />}
        title={<span className="font-mono">{subscription.reference}</span>}
        badge={<StatusBadge kind="subscription" status={subscription.status} />}
        sub={`${detail.company.name} · ${subscription.plan_name} plan`}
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
          <SubscriptionFacts detail={detail} />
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
          <PaymentHistory detail={detail} />
        </div>
        <div className={COLUMN}>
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
