"use client";

import { useState } from "react";
import { AppDialog } from "@/components/shared/app-dialog";
import { MIN_ADMIN_REASON } from "@/lib/admin-ops";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  label: string;
  placeholder?: string;
  confirmLabel: string;
  destructive?: boolean;
  isSubmitting?: boolean;
  minLength?: number;
  children?: React.ReactNode;
  onConfirm: (reason: string) => void;
}

export const ReasonDialog = function ({
  isOpen,
  onOpenChange,
  title,
  description,
  label,
  placeholder,
  confirmLabel,
  destructive,
  isSubmitting,
  minLength = MIN_ADMIN_REASON,
  children,
  onConfirm,
}: Props) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const tooShort = reason.trim().length < minLength;

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        onOpenChange(open);
        if (!open) {
          setReason("");
          setTouched(false);
        }
      }}
      title={title}
      description={description}
      isSubmitting={isSubmitting}
      primaryAction={{
        label: confirmLabel,
        variant: destructive ? "destructive" : "default",
        isLoading: isSubmitting,
        onClick: () => {
          setTouched(true);
          if (!tooShort) onConfirm(reason.trim());
        },
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {children}
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">{label}</span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            onBlur={() => setTouched(true)}
            rows={4}
            maxLength={500}
            placeholder={placeholder}
            className="bg-page focus:border-primary rounded-xl border px-3 py-2 text-sm outline-none"
          />
          {touched && tooShort ? (
            <span className="text-destructive text-xs">At least {minLength} characters</span>
          ) : (
            <span className="text-subtle text-xs">{reason.trim().length}/500</span>
          )}
        </label>
      </div>
    </AppDialog>
  );
};
