"use client";

import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Tone = "brand" | "danger" | "warning" | "neutral";

const TONES: Record<Tone, string> = {
  brand: "bg-brand-50 text-primary",
  danger: "bg-rose-50 text-rose",
  warning: "bg-highlight-50 text-warn",
  neutral: "bg-line-2 text-ink-2",
};

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  isLoading?: boolean;
  icon?: LucideIcon;
  tone?: Tone;
  confirmVariant?: "default" | "destructive" | "dark";
  children?: React.ReactNode;
}

export const ConfirmDialog = function ({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  isLoading = false,
  icon: Icon,
  tone,
  confirmVariant = "default",
  children,
}: Props) {
  const iconTone = tone ?? (confirmVariant === "destructive" ? "danger" : "brand");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent className="gap-0 sm:max-w-[460px]" showCloseButton={false}>
        <DialogHeader className="flex-row items-start gap-3.5 text-left">
          {Icon && (
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-[13px]", TONES[iconTone])}>
              <Icon className="size-5" />
            </span>
          )}
          <div className="grid min-w-0 gap-1.5 pt-0.5">
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription className="text-[13.5px]">{description}</DialogDescription>}
          </div>
        </DialogHeader>

        {children && <div className="mt-5">{children}</div>}

        <DialogFooter className="mt-6 gap-2.5">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant === "destructive" ? "danger" : confirmVariant}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
