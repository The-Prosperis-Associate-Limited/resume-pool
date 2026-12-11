"use client";

import { ArrowRight, Clock, Unlock } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Notice } from "@/components/shared/notice";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetLabel } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { Quota, UnlockResult } from "@/types/billing";
import type { APIResponse } from "@/types/response";

const untilReset = (iso: string, now: number) => {
  const minutes = Math.max(0, Math.round((new Date(iso).getTime() - now) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
};

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  publicRef: string;
  title: string;
  quota: Quota;
  onUnlocked: (left: number) => void;
  hired?: boolean;
}

export const UnlockDialog = function ({ isOpen, onOpenChange, publicRef, title, quota, onUnlocked, hired }: Props) {
  const { user } = useSession();
  const company = user?.client_account?.company?.name ?? "your company";
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const unlock = useSubmitData<{ public_ref: string }, APIResponse<UnlockResult>>({
    url: API_ENDPOINTS.client.unlock,
    onSuccessMessage: `CV unlocked · ${quota.left - 1} left today`,
    onSuccess: () => {
      onOpenChange(false);
      onUnlocked(quota.left - 1);
    },
  });

  const reset = resetLabel(quota.resets_at);

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      icon={Unlock}
      title="Unlock this CV?"
      description={
        <>
          <b className="text-foreground">{title}</b> · {publicRef}
        </>
      }
      confirmLabel="Unlock CV"
      cancelLabel="Not now"
      isLoading={unlock.isPending}
      onConfirm={() => unlock.mutate({ public_ref: publicRef })}
    >
      {hired && (
        <Notice tone="warning" className="mb-3">
          This candidate has marked themselves hired, so they may not be looking for a new role.
        </Notice>
      )}
      <dl className="bg-page grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-[16px] p-4 text-center">
        <div>
          <dt className="text-muted-foreground text-xs font-semibold">Left now</dt>
          <dd className="text-[30px] leading-tight font-extrabold tracking-[-0.04em] tabular-nums">{quota.left}</dd>
        </div>
        <ArrowRight className="text-subtle size-5" />
        <div>
          <dt className="text-muted-foreground text-xs font-semibold">After</dt>
          <dd className="text-primary text-[30px] leading-tight font-extrabold tracking-[-0.04em] tabular-nums">
            {quota.left - 1}
          </dd>
        </div>
      </dl>
      <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-xs">
        <Clock className="size-3.5 shrink-0" />
        Your {quota.allowance} daily unlocks reset at {reset} (in {untilReset(quota.resets_at, now)}).
      </p>
      <p className="border-brand-100 bg-brand-50 text-ink-2 mt-4 rounded-[14px] border p-3.5 text-[13px]">
        You&apos;ll see the full CV, name, phone and email. The candidate is told that <b>{company}</b> unlocked them.
        Reopening it later is free.
      </p>
    </ConfirmDialog>
  );
};
