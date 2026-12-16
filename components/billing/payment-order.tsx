"use client";

import { Check, Copy, FileText, Info, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { TransferArt } from "@/components/illustrations/empty-art";
import { AppDropzone } from "@/components/shared/app-dropzone";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import {
  formatDateTime,
  formatNairaFull,
  PAYMENT_SUNDAY_NOTE,
  PAYMENT_TURNAROUND,
  periodOf,
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
} from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { showToast } from "@/lib/show-toast";
import { cn } from "@/lib/utils";
import type { PaymentAccount, Subscription } from "@/types/billing";

const CopyRow = function ({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      showToast("success", `${label} copied`);
    } catch {
      showToast("error", "Couldn't copy. Select the text instead.");
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 border-b py-2.5 last:border-b-0">
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs font-semibold">{label}</p>
        <p className={cn("font-bold break-words", mono && "font-mono tracking-wide tabular-nums")}>{value}</p>
      </div>
      <Button variant="ghost" size="icon-sm" aria-label={`Copy ${label.toLowerCase()}`} onClick={copy}>
        <Copy />
      </Button>
    </div>
  );
};

const STEPS = ["Plan chosen", "Transfer", "Upload receipt", "We confirm"];

const Steps = function ({ active }: { active: number }) {
  return (
    <ol className="flex items-center gap-1.5 text-xs font-semibold">
      {STEPS.map((step, index) => {
        const done = index < active;
        const current = index === active;
        return (
          <li key={step} className="flex shrink-0 items-center gap-1.5">
            {index > 0 && <span className={cn("h-px w-3 sm:w-6", done || current ? "bg-primary" : "bg-border")} />}
            <span
              className={cn(
                "relative inline-flex h-7 items-center gap-1.5 rounded-full px-2.5",
                done ? "text-primary" : current ? "text-brand-700" : "text-muted-foreground",
              )}
            >
              {current && (
                <motion.span
                  layoutId="checkout-step"
                  transition={SPRING}
                  className="bg-brand-50 absolute inset-0 rounded-full"
                />
              )}
              <span
                className={cn(
                  "relative grid size-4.5 place-items-center rounded-full text-[10px]",
                  done ? "bg-primary text-white" : current ? "bg-primary text-white" : "bg-line-2 text-ink-2",
                )}
              >
                {done ? <Check className="size-3" /> : index + 1}
              </span>
              <span className={cn("relative", !current && "max-sm:sr-only")}>{step}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export const PaymentOrder = function ({ order, account }: { order: Subscription; account: PaymentAccount }) {
  const [note, setNote] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const inReview = order.status === "PAYMENT_REVIEW";
  const lastReturned = order.payments.find(
    (payment) => payment.status === "REJECTED" && payment.rejected_reason !== "Replaced by a newer receipt",
  );
  const latest = order.payments[0];

  const upload = useSubmitData<FormData>({
    url: API_ENDPOINTS.client.receipt(order.reference),
    onSuccessMessage: `Receipt received. We'll confirm it ${PAYMENT_TURNAROUND}.`,
    onSuccess: () => setNote(""),
  });

  const cancel = useSubmitData({
    url: API_ENDPOINTS.client.cancelOrder(order.reference),
    onSuccessMessage: "Order cancelled",
    onSuccess: () => setConfirmCancel(false),
  });

  const sendFile = (file: File) => {
    const form = new FormData();
    form.append("file", file);
    if (note.trim()) form.append("note", note.trim());
    upload.mutate(form);
  };

  return (
    <section className="overflow-hidden rounded-[18px] border bg-white shadow-xs">
      <div className="border-line-2 bg-page/50 border-b px-5 py-3 sm:px-6">
        <Steps active={inReview ? 3 : lastReturned ? 2 : 1} />
      </div>
      <div className="flex items-start justify-between gap-4 border-b p-5 sm:p-6">
        <div className="min-w-0 flex-1">
          <p className="text-brand-700 text-xs font-bold tracking-[0.08em] uppercase">
            {inReview ? "Payment received" : "Pay by transfer"}
          </p>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight">
            {order.plan_name}{" "}
            {order.is_upgrade ? "upgrade" : `${periodOf(order.billing_period).label.toLowerCase()} plan`} ·{" "}
            {formatNairaFull(order.amount)}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {inReview
              ? `We're matching your receipt to the transfer. You'll be notified and emailed ${PAYMENT_TURNAROUND}.`
              : "Transfer the exact amount, put the reference in the narration, then upload the receipt here."}
          </p>
        </div>
        <TransferArt className="hidden h-24 w-36 shrink-0 sm:block" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 p-5 sm:p-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-1 text-sm font-bold">Transfer to</h3>
          <div className="bg-page rounded-[14px] border px-4">
            <CopyRow label="Amount" value={formatNairaFull(order.amount)} />
            <CopyRow label="Account number" value={account.account_number} mono />
            <CopyRow label="Account name" value={account.account_name} />
            <CopyRow label="Bank" value={account.bank_name} />
            <CopyRow label="Narration / reference" value={order.reference} mono />
          </div>
          {account.placeholder && (
            <Notice tone="warning" className="mt-3">
              These bank details are placeholders until Prosperis confirms its account. Don&apos;t transfer to them yet.
            </Notice>
          )}
          <Notice tone="info" className="mt-3">
            {PAYMENT_SUNDAY_NOTE}
          </Notice>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-3">
          <h3 className="text-sm font-bold">{inReview ? "Your receipt" : "Upload your receipt"}</h3>
          {lastReturned && !inReview && (
            <Notice tone="danger">
              <b>We couldn&apos;t confirm your last receipt.</b> {lastReturned.rejected_reason}
            </Notice>
          )}
          {inReview && latest ? (
            <div className="bg-page flex flex-wrap items-center gap-3 rounded-[14px] border p-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border bg-white">
                <FileText className="text-primary size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{latest.file_name}</p>
                <p className="text-muted-foreground text-xs">
                  {latest.source === "ADMIN_ATTACHED" ? "Attached by Prosperis" : "Uploaded"}{" "}
                  {formatDateTime(latest.submitted_at)}
                </p>
              </div>
              <StatusBadge kind="payment" status="PENDING" />
            </div>
          ) : (
            <>
              <AppDropzone
                accept={RECEIPT_TYPES}
                maxBytes={RECEIPT_MAX_BYTES}
                title={
                  <>
                    Drop the receipt here, or <span className="text-primary">browse</span>
                  </>
                }
                hint="PDF, JPG, PNG or WebP · Max 5 MB · A screenshot from your banking app is fine"
                isUploading={upload.isPending}
                onReject={(message) => showToast("error", message)}
                onFile={sendFile}
                className="py-7"
              />
              <label className="grid gap-1.5 text-sm">
                <span className="font-semibold">
                  Note for our team <span className="text-muted-foreground font-normal">(optional)</span>
                </span>
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={500}
                  placeholder="e.g. Paid from our GTBank account on Friday"
                  className="focus:border-primary focus:ring-primary/12 placeholder:text-subtle h-10.5 rounded-[12px] border bg-white px-3 shadow-xs transition-shadow outline-none focus:ring-4"
                />
              </label>
            </>
          )}
          <p className="text-muted-foreground flex items-start gap-2 text-xs">
            <Info className="mt-px size-3.5 shrink-0" />
            Sent the receipt by email or WhatsApp instead? Our team will attach it here for you.
          </p>
          {!inReview && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground w-fit"
              onClick={() => setConfirmCancel(true)}
            >
              <X /> Cancel this order
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Cancel this order?"
        description="Only cancel if you haven't transferred the money. You can choose a plan again at any time."
        confirmLabel="Cancel order"
        cancelLabel="Keep it"
        confirmVariant="destructive"
        isLoading={cancel.isPending}
        onConfirm={() => cancel.mutate(undefined)}
      />
    </section>
  );
};
