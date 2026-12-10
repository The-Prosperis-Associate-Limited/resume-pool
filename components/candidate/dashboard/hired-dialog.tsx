"use client";

import { HireArt } from "@/components/illustrations/empty-art";
import { AppDialog } from "@/components/shared/app-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  name: string | null;
}

export const HiredDialog = function ({ isOpen, onOpenChange, name }: Props) {
  const { mutate, isPending, variables } = useSubmitData<{ through_cvplace: boolean }>({
    url: API_ENDPOINTS.candidate.hired,
    onSuccessMessage: "Congratulations on the new role!",
    onSuccess: () => onOpenChange(false),
  });

  return (
    <AppDialog isOpen={isOpen} onOpenChange={onOpenChange} title="You've been hired" isSubmitting={isPending}>
      <div className="grid justify-items-center text-center">
        <HireArt className="h-24 w-32" />
        <p className="mt-3 text-xl font-extrabold tracking-[-0.03em]">Congratulations{name ? `, ${name}` : ""}!</p>
        <p className="text-muted-foreground mt-2 max-w-sm text-sm">
          We&apos;ll take you out of search so employers stop calling. Did you find the job through CVplace?
        </p>
        <div className="mt-6 flex w-full flex-col-reverse justify-center gap-2.5 sm:flex-row">
          <Button
            variant="outline"
            isLoading={isPending && variables?.through_cvplace === false}
            disabled={isPending}
            onClick={() => mutate({ through_cvplace: false })}
          >
            Somewhere else
          </Button>
          <Button
            isLoading={isPending && variables?.through_cvplace === true}
            disabled={isPending}
            onClick={() => mutate({ through_cvplace: true })}
          >
            Yes, through CVplace
          </Button>
        </div>
        <p className="text-subtle mt-4 text-xs">Everything is kept. Come back to the pool whenever you like.</p>
      </div>
    </AppDialog>
  );
};
