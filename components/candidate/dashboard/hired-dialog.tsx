"use client";

import { useState } from "react";
import { HireArt } from "@/components/illustrations/empty-art";
import { AppDialog } from "@/components/shared/app-dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  name: string | null;
}

export const HiredDialog = function ({ isOpen, onOpenChange, name }: Props) {
  const [stayVisible, setStayVisible] = useState(true);
  const { mutate, isPending, variables } = useSubmitData<{ through_cvplace: boolean; stay_visible: boolean }>({
    url: API_ENDPOINTS.candidate.hired,
    onSuccessMessage: "Congratulations on the new role!",
    onSuccess: () => onOpenChange(false),
  });

  return (
    <AppDialog isOpen={isOpen} onOpenChange={onOpenChange} title="You've been hired" isSubmitting={isPending}>
      <div className="grid justify-items-center text-center">
        <HireArt className="h-24 w-32" />
        <p className="mt-3 text-xl font-extrabold tracking-[-0.03em]">Congratulations{name ? `, ${name}` : ""}!</p>
        <p className="text-muted-foreground mt-2 max-w-sm text-sm">Did you find the job through CVplace?</p>

        <label className="bg-page mt-5 flex w-full items-start justify-between gap-4 rounded-[14px] border p-3.5 text-left">
          <span>
            <b className="block text-[13px]">Keep my profile in the pool, marked hired</b>
            <span className="text-muted-foreground block text-xs">
              {stayVisible
                ? "Companies still see your anonymised profile with a Hired badge, so they know you're settled."
                : "Your profile leaves search, so companies stop finding you."}
            </span>
          </span>
          <Switch
            checked={stayVisible}
            disabled={isPending}
            onCheckedChange={setStayVisible}
            aria-label="Keep my profile in the pool, marked hired"
          />
        </label>

        <div className="mt-5 flex w-full flex-col-reverse justify-center gap-2.5 sm:flex-row">
          <Button
            variant="outline"
            isLoading={isPending && variables?.through_cvplace === false}
            disabled={isPending}
            onClick={() => mutate({ through_cvplace: false, stay_visible: stayVisible })}
          >
            Somewhere else
          </Button>
          <Button
            isLoading={isPending && variables?.through_cvplace === true}
            disabled={isPending}
            onClick={() => mutate({ through_cvplace: true, stay_visible: stayVisible })}
          >
            Yes, through CVplace
          </Button>
        </div>
        <p className="text-subtle mt-4 text-xs">
          Everything is kept. You can change this later, or come back to the pool whenever you like.
        </p>
      </div>
    </AppDialog>
  );
};
