"use client";

import { Button } from "@/components/ui/button";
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

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  primaryAction?: PrimaryAction;
  cancelLabel?: string;
  isSubmitting?: boolean;
}

export const AppDialog = function ({
  isOpen,
  onOpenChange,
  children,
  title,
  description,
  primaryAction,
  cancelLabel = "Cancel",
  isSubmitting,
}: Props) {
  const handleOpenChange = (open: boolean) => {
    if (!open && isSubmitting) return;
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[480px]">
        <DialogHeader className="border-line-2 border-b px-6 pt-5.5 pr-14 pb-4.5">
          <DialogTitle className="text-[17px]">{title}</DialogTitle>
          {description && <DialogDescription className="text-[13px]">{description}</DialogDescription>}
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {primaryAction && (
          <DialogFooter className="border-line-2 gap-2.5 border-t bg-slate-50/60 px-6 py-4">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onOpenChange(false)}>
              {cancelLabel}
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
