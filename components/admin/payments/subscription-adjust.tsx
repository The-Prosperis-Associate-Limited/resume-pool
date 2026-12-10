"use client";

import { CalendarPlus, Undo2 } from "lucide-react";
import { useState } from "react";
import { ReasonDialog } from "@/components/admin/ops/reason-dialog";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ADJUSTMENT_LABEL, canWrite } from "@/lib/admin-ops";
import { formatDateTime, formatNairaFull } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminSubscriptionDetail } from "@/types/billing";

export const SubscriptionAdjust = function ({ detail }: { detail: AdminSubscriptionDetail }) {
  const { user } = useSession();
  const { subscription } = detail;
  const [dialog, setDialog] = useState<"extend" | "refund" | null>(null);
  const [days, setDays] = useState("7");
  const [amount, setAmount] = useState(String(subscription.amount));

  const extend = useSubmitData<{ days: number; reason: string }>({
    url: API_ENDPOINTS.admin.extendSubscription(subscription.reference),
    onSuccessMessage: "Plan extended. The company has been told.",
    onSuccess: () => setDialog(null),
  });
  const refund = useSubmitData<{ amount: number; reason: string }>({
    url: API_ENDPOINTS.admin.refundSubscription(subscription.reference),
    onSuccessMessage: "Refund recorded. The plan has ended.",
    onSuccess: () => setDialog(null),
  });

  const canExtend = subscription.status === "ACTIVE";
  const canRefund = ["ACTIVE", "SUSPENDED", "EXPIRED"].includes(subscription.status);
  const allowed = canWrite(user, "billing");

  if (!allowed && detail.adjustments.length === 0) return null;

  return (
    <section className="bg-card grid grid-cols-[minmax(0,1fr)] gap-3 rounded-[18px] border p-4 shadow-xs sm:p-5">
      <div>
        <h2 className="text-[15px] font-bold">Adjustments</h2>
        <p className="text-muted-foreground mt-1 text-sm">Extensions, refunds and suspensions on this plan.</p>
      </div>

      {allowed && (canExtend || canRefund) && (
        <div className="flex flex-wrap gap-2">
          {canExtend && (
            <Button variant="outline" className="rounded-xl" onClick={() => setDialog("extend")}>
              <CalendarPlus /> Extend
            </Button>
          )}
          {canRefund && (
            <Button variant="outline" className="text-destructive rounded-xl" onClick={() => setDialog("refund")}>
              <Undo2 /> Record a refund
            </Button>
          )}
        </div>
      )}

      {detail.adjustments.length === 0 ? (
        <p className="text-muted-foreground text-sm">None yet.</p>
      ) : (
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-2">
          {detail.adjustments.map((entry) => (
            <li key={entry.id} className="rounded-xl border p-3 text-sm">
              <p className="font-semibold">
                {ADJUSTMENT_LABEL[entry.kind]}
                {entry.days ? ` by ${entry.days} day${entry.days === 1 ? "" : "s"}` : ""}
                {entry.amount !== null ? ` · ${formatNairaFull(entry.amount)}` : ""}
              </p>
              <p className="text-muted-foreground text-xs">
                {formatDateTime(entry.at)}
                {entry.by ? ` by ${entry.by}` : ""}
              </p>
              <p className="text-ink-2 mt-1 text-xs">{entry.reason}</p>
            </li>
          ))}
        </ol>
      )}

      <ReasonDialog
        isOpen={dialog === "extend"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Extend this plan"
        description="Adds days to the end of the period, and pushes back any renewal queued behind it."
        label="Reason (shown to the company)"
        placeholder="e.g. Making up for the two days the account was suspended in error"
        confirmLabel="Extend plan"
        isSubmitting={extend.isPending}
        onConfirm={(reason) => extend.mutate({ days: Number(days), reason })}
      >
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Days to add (1–90)</span>
          <input
            inputMode="numeric"
            value={days}
            onChange={(event) => setDays(event.target.value.replace(/\D/g, ""))}
            className="bg-page focus:border-primary h-10 w-32 rounded-xl border px-3 text-sm tabular-nums outline-none"
          />
        </label>
      </ReasonDialog>

      <ReasonDialog
        isOpen={dialog === "refund"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Record a refund"
        description="Send the money back by transfer first. This only records it: the plan ends now, a queued renewal starts now, and the company keeps read-only access to CVs it unlocked."
        label="Reason (kept on the record)"
        placeholder="e.g. Ordered the wrong plan; moved to Basic"
        confirmLabel="Record refund and end plan"
        destructive
        isSubmitting={refund.isPending}
        onConfirm={(reason) => refund.mutate({ amount: Number(amount), reason })}
      >
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">
            Amount sent back (₦, up to {formatNairaFull(subscription.amount)})
          </span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ""))}
            className="bg-page focus:border-primary h-10 w-48 rounded-xl border px-3 text-sm tabular-nums outline-none"
          />
        </label>
      </ReasonDialog>
    </section>
  );
};
