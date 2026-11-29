"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useForm, useWatch } from "react-hook-form";
import { FormTextarea } from "@/components/form/form-textarea";
import { AppDialog } from "@/components/shared/app-dialog";
import { useSubmitData } from "@/hooks/use-submit-data";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { reportSchema, type ReportValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { ReportResult } from "@/types/workspace";

export interface ReportReasonOption {
  value: string;
  label: string;
  hint: string;
}

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  reasons: ReportReasonOption[];
  url: string;
  extraBody?: Record<string, string>;
}

export const ReportDialog = function ({ isOpen, onOpenChange, title, description, reasons, url, extraBody }: Props) {
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ReportValues>({ resolver: zodResolver(reportSchema), defaultValues: { reason: "", details: "" } });
  const reason = useWatch({ control, name: "reason" });

  const close = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  const { mutate, isPending } = useSubmitData<ReportValues, APIResponse<ReportResult>>({
    url,
    getBody: (values) => ({ ...extraBody, reason: values.reason, ...(values.details && { details: values.details }) }),
    onSuccessMessage: "Thanks, our team will look into it",
    onSuccess: () => close(false),
  });

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={close}
      title={title}
      description={description}
      isSubmitting={isPending}
      primaryAction={{ label: "Send report", form: "report-form", isLoading: isPending }}
    >
      <form id="report-form" onSubmit={handleSubmit((values) => mutate(values))} className="grid gap-4" noValidate>
        <div role="radiogroup" aria-label="What's wrong" className="grid gap-2">
          {reasons.map((option) => {
            const selected = reason === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setValue("reason", option.value, { shouldValidate: true })}
                className={cn(
                  "relative flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                  selected ? "border-primary" : "hover:bg-page",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="report-reason"
                    transition={SPRING}
                    className="bg-brand-50 absolute inset-0 rounded-xl"
                  />
                )}
                <span
                  className={cn(
                    "relative mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full border",
                    selected && "border-primary bg-primary text-white",
                  )}
                >
                  {selected && <Check className="size-3" />}
                </span>
                <span className="relative">
                  <span className="block text-sm font-bold">{option.label}</span>
                  <span className="text-muted-foreground block text-[13px]">{option.hint}</span>
                </span>
              </button>
            );
          })}
          {errors.reason && <p className="text-destructive text-[13px]">{errors.reason.message}</p>}
        </div>
        <FormTextarea<ReportValues>
          control={control}
          errors={errors}
          name="details"
          label={reason === "OTHER" ? "What's wrong?" : "Anything else we should know? (optional)"}
          maxLength={1000}
          rows={3}
        />
      </form>
    </AppDialog>
  );
};
