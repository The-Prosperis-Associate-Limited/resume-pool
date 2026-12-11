"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PrimaryAction {
  label: string;
  onClick?: () => void;
  form?: string;
  isLoading?: boolean;
  disabled?: boolean;
  variant?: "default" | "destructive";
}

interface SecondaryAction {
  label: string;
  onClick: () => void;
  isLoading?: boolean;
}

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  primaryAction?: PrimaryAction;
  secondaryAction?: SecondaryAction;
  cancelLabel?: string;
  isSubmitting?: boolean;
  size?: "default" | "document";
}

export const AppDialog = function ({
  isOpen,
  onOpenChange,
  children,
  title,
  description,
  primaryAction,
  secondaryAction,
  cancelLabel = "Cancel",
  isSubmitting,
  size = "default",
}: Props) {
  const handleOpenChange = (open: boolean) => {
    if (!open && isSubmitting) return;
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0",
          size === "document" ? "sm:max-w-4xl" : "sm:max-w-[480px]",
        )}
      >
        <DialogHeader className="border-line-2 border-b px-6 pt-5.5 pr-14 pb-4.5">
          <DialogTitle className="text-[17px]">{title}</DialogTitle>
          {description && <DialogDescription className="text-[13px]">{description}</DialogDescription>}
        </DialogHeader>

        <div className={cn("min-h-0 flex-1 overflow-y-auto", size === "document" ? "p-3 sm:p-4" : "px-6 py-5")}>
          {children}
        </div>

        {primaryAction && (
          <DialogFooter className="border-line-2 bg-page/60 gap-2.5 border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting && !secondaryAction?.isLoading}
              isLoading={secondaryAction?.isLoading}
              onClick={secondaryAction?.onClick ?? (() => onOpenChange(false))}
            >
              {secondaryAction?.label ?? cancelLabel}
            </Button>
            <Button
              type={primaryAction.form ? "submit" : "button"}
              form={primaryAction.form}
              onClick={primaryAction.onClick}
              isLoading={primaryAction.isLoading}
              disabled={primaryAction.disabled}
              variant={primaryAction.variant === "destructive" ? "danger" : primaryAction.variant}
            >
              {primaryAction.label}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
