"use client";

import { PartyPopper, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { HireArt } from "@/components/illustrations/empty-art";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { fadeUp } from "@/lib/motion";
import type { APIResponse } from "@/types/response";
import type { PendingHire } from "@/types/workspace";

const HireRequest = function ({ hire }: { hire: PendingHire }) {
  const [confirming, setConfirming] = useState(false);
  const [declining, setDeclining] = useState(false);
  const confirm = useSubmitData<void>({
    url: API_ENDPOINTS.candidate.confirmHire(hire.id),
    onSuccessMessage: "Congratulations! Your profile has left the pool.",
    onSuccess: () => setConfirming(false),
  });
  const decline = useSubmitData<void>({
    url: API_ENDPOINTS.candidate.declineHire(hire.id),
    onSuccessMessage: "Thanks for letting us know. Your profile stays in the pool.",
    onSuccess: () => setDeclining(false),
  });

  return (
    <motion.div
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit="exit"
      className="flex flex-col gap-4 rounded-2xl border border-teal-200 bg-white p-5 sm:flex-row sm:items-center"
    >
      <HireArt className="h-20 w-28 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-lg font-extrabold tracking-tight">Did {hire.company_name} hire you?</p>
        <p className="text-muted-foreground mt-0.5 text-sm">
          They told us on {formatDate(hire.marked_at)} that they hired you
          {hire.role_title ? ` as ${hire.role_title}` : ""}. If that&apos;s right, confirm and we&apos;ll take your
          profile out of the pool so companies stop contacting you.
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Button className="rounded-xl" onClick={() => setConfirming(true)}>
            <PartyPopper /> Yes, I was hired
          </Button>
          <Button variant="outline" className="rounded-xl" onClick={() => setDeclining(true)}>
            <X /> No, not hired
          </Button>
        </div>
      </div>
      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title="Confirm the hire?"
        description="Your profile leaves the pool and is marked hired. You can come back and look again whenever you like."
        confirmLabel="Confirm"
        icon={PartyPopper}
        iconClassName="text-primary"
        onConfirm={() => confirm.mutate()}
        isLoading={confirm.isPending}
      />
      <ConfirmDialog
        isOpen={declining}
        onOpenChange={setDeclining}
        title={`Tell ${hire.company_name} you weren't hired?`}
        description="Your profile stays in the pool exactly as it is."
        confirmLabel="Not hired"
        icon={X}
        iconClassName="text-primary"
        onConfirm={() => decline.mutate()}
        isLoading={decline.isPending}
      />
    </motion.div>
  );
};

export const HireRequests = function () {
  const { data } = useGetData<APIResponse<PendingHire[]>>({
    url: API_ENDPOINTS.candidate.hires,
    staleTime: 0,
    silentErrors: true,
  });
  const hires = data?.data ?? [];

  return (
    <AnimatePresence initial={false}>
      {hires.map((hire) => (
        <HireRequest key={hire.id} hire={hire} />
      ))}
    </AnimatePresence>
  );
};
