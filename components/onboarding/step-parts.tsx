"use client";

import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fadeUp } from "@/lib/motion";
import { ONBOARDING_STEPS } from "@/lib/onboarding";
import type { OnboardingStep } from "@/types/candidate";

interface HeaderProps {
  step: OnboardingStep;
  title: string;
  lead: React.ReactNode;
}

export const StepHeader = function ({ step, title, lead }: HeaderProps) {
  const index = ONBOARDING_STEPS.findIndex((entry) => entry.step === step);

  return (
    <div className="mb-6 sm:mb-7">
      <span className="bg-brand-50 text-brand-700 inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold">
        {step === "REVIEW" ? "Last step" : `Step ${index + 1} of ${ONBOARDING_STEPS.length}`}
      </span>
      <h1 className="mt-3.5 text-2xl font-extrabold tracking-[-0.035em] sm:text-[28px]">{title}</h1>
      <p className="text-muted-foreground mt-1.5 text-[15px]">{lead}</p>
    </div>
  );
};

interface ActionsProps {
  backHref?: string;
  formId?: string;
  label: string;
  isLoading?: boolean;
  disabled?: boolean;
  note?: React.ReactNode;
  onClick?: () => void;
}

export const StepActions = function ({ backHref, formId, label, isLoading, disabled, note, onClick }: ActionsProps) {
  return (
    <div className="border-line-2 -mx-5 mt-8 -mb-5 flex flex-col-reverse gap-3 rounded-b-[18px] border-t bg-slate-50/60 px-5 py-4 sm:-mx-8 sm:-mb-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      {backHref ? (
        <Button asChild variant="outline" size="lg">
          <Link href={backHref}>
            <ArrowLeft /> Back
          </Link>
        </Button>
      ) : (
        <span />
      )}
      <Button
        type={formId ? "submit" : "button"}
        form={formId}
        onClick={onClick}
        isLoading={isLoading}
        disabled={disabled}
        size="lg"
        className="group sm:order-last"
      >
        {label} <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
      </Button>
      {note && <p className="text-muted-foreground text-xs sm:ml-auto sm:text-right">{note}</p>}
    </div>
  );
};

interface RowProps {
  title: string;
  subtitle?: string;
  onRemove?: () => void;
  children: React.ReactNode;
}

export const RepeatRow = function ({ title, subtitle, onRemove, children }: RowProps) {
  return (
    <motion.section
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit="exit"
      className="rounded-[14px] border p-4 shadow-xs sm:p-5"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-bold">{title}</h3>
          {subtitle && <p className="text-muted-foreground truncate text-[13px]">{subtitle}</p>}
        </div>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onRemove}
            aria-label={`Remove ${title}`}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <div className="grid gap-4">{children}</div>
    </motion.section>
  );
};

export const AddRowButton = function ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={onClick}
      className="text-primary hover:border-primary hover:bg-brand-50 w-full border-dashed"
    >
      <Plus /> {children}
    </Button>
  );
};
