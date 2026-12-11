"use client";

import { CarFront } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { ReviewDetail } from "@/types/admin";

export const DriverNotice = function ({ detail, allowed }: { detail: ReviewDetail; allowed: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const move = useSubmitData({
    url: API_ENDPOINTS.admin.redirectDriver(detail.profile.public_ref),
    onSuccessMessage: "Sent to Hire Drivers. The CVplace account is deleted.",
    onSuccess: () => router.push("/admin/reviews"),
  });

  if (!detail.driver?.detected) return null;

  return (
    <Notice tone="warning" className="mb-4">
      <b>This looks like a driver profile</b> ({detail.driver.matched.join(", ")}). Drivers belong on Hire Drivers.
      {allowed ? (
        <Button variant="outline" size="sm" className="mt-2 flex" onClick={() => setConfirming(true)}>
          <CarFront /> Move to Hire Drivers
        </Button>
      ) : (
        <span className="mt-1 block">A super admin or support admin can move them.</span>
      )}
      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={`Move ${detail.profile.public_ref} to Hire Drivers?`}
        description="We email them the Hire Drivers link and permanently delete their CVplace account. This can't be undone."
        confirmLabel="Email link and delete account"
        confirmVariant="destructive"
        isLoading={move.isPending}
        onConfirm={() => move.mutate(undefined)}
      />
    </Notice>
  );
};
