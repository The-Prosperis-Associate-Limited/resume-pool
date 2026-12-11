"use client";

import { CarFront } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";

interface Props {
  publicRef: string;
  driver: { detected: boolean; matched: string[]; offered_at: string | null; declined_at: string | null } | undefined;
  allowed: boolean;
  backTo: string;
  className?: string;
}

export const DriverNotice = function ({ publicRef, driver, allowed, backTo, className }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const move = useSubmitData({
    url: API_ENDPOINTS.admin.redirectDriver(publicRef),
    skipRefetch: true,
    onSuccessMessage: "Sent to Hire Drivers. The CVplace account is deleted.",
    onSuccess: () => router.push(backTo),
  });

  if (!driver?.detected) return null;

  return (
    <Notice tone="warning" title="This looks like a driver profile" className={className}>
      {driver.matched.length
        ? `It mentions ${driver.matched.map((text) => `“${text}”`).join(", ")}. `
        : "Our AI check read it as driving work when they submitted. "}
      Driving jobs are listed on Hire Drivers, not CVplace. Check the CV first: this is a flag, not a verdict.
      {driver.declined_at && (
        <span className="mt-1 block font-semibold">
          They were offered Haya Drivers when they submitted and chose to stay on CVplace.
        </span>
      )}
      {allowed ? (
        <Button variant="secondary" size="sm" className="mt-2.5 flex" onClick={() => setConfirming(true)}>
          <CarFront /> Move to Hire Drivers
        </Button>
      ) : (
        <span className="mt-1 block">An admin with candidate access can move them.</span>
      )}
      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={`Move ${publicRef} to Hire Drivers?`}
        description="We email them one message with the Hire Drivers link, then permanently delete their CVplace account. This can't be undone."
        confirmLabel="Email link and delete account"
        confirmVariant="destructive"
        icon={CarFront}
        isLoading={move.isPending}
        onConfirm={() => move.mutate(undefined)}
      />
    </Notice>
  );
};
