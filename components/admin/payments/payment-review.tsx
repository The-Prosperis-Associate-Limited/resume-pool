"use client";

import { ArrowLeft, BadgeCheck, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppDialog } from "@/components/shared/app-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite } from "@/lib/admin-ops";
import { PAYMENT_STATUS, formatNairaFull, periodOf } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminPaymentDetail } from "@/types/billing";
import type { APIResponse } from "@/types/response";
import { ReceiptViewer } from "./receipt-viewer";
import { PaymentHistory, SubscriptionFacts } from "./subscription-panel";

const REASONS = [
  "We can't find a transfer for this amount in our account yet.",
  "The amount on the receipt doesn't match the plan price.",
  "The receipt is unreadable. Please upload a clearer copy.",
  "The narration doesn't include the order reference.",
];

export const PaymentReview = function ({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const { data, error } = useGetData<APIResponse<AdminPaymentDetail>>({
    url: API_ENDPOINTS.admin.payment(paymentId),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;

  const { user } = useSession();
  const confirm = useSubmitData({
    url: API_ENDPOINTS.admin.confirmPayment(paymentId),
    onSuccessMessage: "Payment confirmed. The plan is active.",
    onSuccess: () => router.push("/admin/payments"),
  });

  const reject = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.rejectPayment(paymentId),
    onSuccessMessage: "Receipt returned to the client",
    onSuccess: () => router.push("/admin/payments"),
  });

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit rounded-lg">
      <Link href="/admin/payments">
        <ArrowLeft /> Payments
      </Link>
    </Button>
  );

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
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-[520px] rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const { payment, subscription } = detail;
  const pending = payment.status === "PENDING";
  const allowed = canWrite(user, "billing");

  return (
    <div className="grid gap-4">
      {back}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="bg-card min-w-0 rounded-[18px] border p-4 shadow-xs sm:p-5">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-lg font-extrabold tracking-tight">
              Receipt for {formatNairaFull(subscription.amount)}
            </h1>
            <span className="text-muted-foreground text-xs">{payment.file_name}</span>
          </div>
          {payment.note && (
            <p className="bg-page text-ink-2 mb-3 rounded-xl border p-3 text-sm">
              {payment.source === "ADMIN_ATTACHED" ? "Admin's note" : "Client's note"}: “{payment.note}”
            </p>
          )}
          <ReceiptViewer
            url={API_ENDPOINTS.admin.paymentReceipt(paymentId)}
            fileName={payment.file_name}
            mimeType={payment.mime_type}
          />
        </section>

        <aside className="grid gap-4 lg:sticky lg:top-6">
          <section className="bg-card rounded-[18px] border p-4 shadow-xs sm:p-5">
            {pending ? (
              <>
                <h2 className="text-[15px] font-bold">Does it match the transfer?</h2>
                <ul className="text-ink-2 marker:text-subtle mt-2 list-disc pl-4.5 text-sm">
                  <li>{formatNairaFull(subscription.amount)} received in the Prosperis account</li>
                  <li>
                    Narration carries <span className="font-mono text-xs">{subscription.reference}</span>
                  </li>
                  <li>Sender looks like {detail.company.name}</li>
                </ul>
                {!allowed ? (
                  <p className="text-muted-foreground mt-4 text-sm">
                    Your admin role can view payments but not confirm them.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-2">
                    <Button className="h-11 rounded-xl" onClick={() => setConfirming(true)}>
                      <BadgeCheck /> Confirm payment
                    </Button>
                    <Button variant="outline" className="h-11 rounded-xl" onClick={() => setRejecting(true)}>
                      <Undo2 /> Return to client
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm">
                This receipt was <b>{PAYMENT_STATUS[payment.status].label.toLowerCase()}</b>
                {payment.rejected_reason ? `: ${payment.rejected_reason}` : "."}
              </p>
            )}
          </section>
          <SubscriptionFacts detail={detail} />
          <PaymentHistory detail={detail} currentId={payment.id} />
        </aside>
      </div>

      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={`Confirm ${formatNairaFull(subscription.amount)} from ${detail.company.name}?`}
        description={
          subscription.is_upgrade
            ? "This is an upgrade paid at the difference. It starts now and keeps the current plan's end date. The client is notified and emailed."
            : detail.company.current_plan && detail.company.current_plan.plan_name === subscription.plan_name
              ? "This is a renewal, so it starts when the current period ends. The client is notified and emailed."
              : `The plan starts now and runs for a ${periodOf(subscription.billing_period).per}. Any other current plan ends. The client is notified and emailed.`
        }
        confirmLabel="Confirm payment"
        icon={BadgeCheck}
        isLoading={confirm.isPending}
        onConfirm={() => confirm.mutate(undefined)}
      />

      <AppDialog
        isOpen={rejecting}
        onOpenChange={setRejecting}
        title="Return this receipt"
        description="Tell the client what's wrong. They'll see it on their billing page and can upload again."
        isSubmitting={reject.isPending}
        primaryAction={{
          label: "Return to client",
          isLoading: reject.isPending,
          disabled: reason.trim().length < 5,
          onClick: () => reject.mutate({ reason: reason.trim() }),
        }}
      >
        <div className="grid gap-3">
          <div className="flex flex-wrap gap-1.5">
            {REASONS.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => setReason(text)}
                className="bg-page hover:border-primary rounded-full border px-2.5 py-1 text-left text-xs"
              >
                {text}
              </button>
            ))}
          </div>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            rows={4}
            aria-label="Reason"
            placeholder="What should the client fix?"
            className="bg-page focus:border-primary rounded-xl border p-3 text-sm outline-none"
          />
        </div>
      </AppDialog>
    </div>
  );
};
