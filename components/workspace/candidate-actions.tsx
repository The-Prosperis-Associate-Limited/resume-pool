"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Flag, MessageSquare, PartyPopper, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { FormTextarea } from "@/components/form/form-textarea";
import { AppDialog } from "@/components/shared/app-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import {
  firstMessageSchema,
  hireMarkSchema,
  MESSAGE_MAX,
  type FirstMessageValues,
  type HireMarkValues,
} from "@/schemas/workspace";
import { cn } from "@/lib/utils";
import type { CandidateProfileStatus } from "@/types/auth";
import type { APIResponse } from "@/types/response";
import type { CandidateWorkspace } from "@/types/workspace";
import { ReportDialog } from "./report-dialog";

interface Props {
  publicRef: string;
  firstName: string;
  status: CandidateProfileStatus;
  workspace: CandidateWorkspace;
  roleHint: string | null;
  className?: string;
}

const CV_REPORT_REASONS = [
  { value: "INACCURATE_CV", label: "The CV isn't accurate", hint: "Qualifications, roles or dates don't hold up." },
  { value: "UNREACHABLE", label: "I can't reach them", hint: "The phone or email doesn't work." },
  { value: "NOT_LOOKING", label: "They aren't looking", hint: "They told us they're no longer job hunting." },
  { value: "OTHER", label: "Something else", hint: "Tell us what happened." },
];

interface MessageActionProps {
  publicRef: string;
  firstName: string;
  threadId: string | null;
  compact?: boolean;
  className?: string;
}

export const MessageAction = function ({ publicRef, firstName, threadId, compact, className }: MessageActionProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { control, handleSubmit, formState } = useForm<FirstMessageValues>({
    resolver: zodResolver(firstMessageSchema),
    defaultValues: { body: "" },
  });
  const start = useSubmitData<FirstMessageValues, APIResponse<{ thread_id: string }>>({
    url: API_ENDPOINTS.client.messages,
    getBody: (values) => ({ public_ref: publicRef, body: values.body }),
    onSuccessMessage: "Message sent",
    onSuccess: ({ data }) => router.push(`/dashboard/messages/${data.thread_id}`),
  });

  if (threadId) {
    return (
      <Button
        asChild
        variant={compact ? "secondary" : "default"}
        size={compact ? "sm" : "default"}
        className={className}
      >
        <Link
          href={`/dashboard/messages/${threadId}`}
          aria-label={compact ? `Open conversation with ${firstName}` : undefined}
        >
          <MessageSquare />{" "}
          <span className={cn(compact && "max-sm:sr-only")}>{compact ? "Open chat" : "Open conversation"}</span>
        </Link>
      </Button>
    );
  }

  return (
    <>
      <Button
        variant={compact ? "secondary" : "default"}
        size={compact ? "sm" : "default"}
        className={className}
        onClick={() => setOpen(true)}
        aria-label={compact ? `Message ${firstName}` : undefined}
      >
        <MessageSquare /> <span className={cn(compact && "max-sm:sr-only")}>Message</span>
      </Button>
      <AppDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={`Message ${firstName}`}
        description="They'll see your company's name. Everyone on your team can read and reply in this conversation."
        isSubmitting={start.isPending}
        primaryAction={{ label: "Send message", form: "first-message", isLoading: start.isPending }}
      >
        <form id="first-message" onSubmit={handleSubmit((values) => start.mutate(values))} noValidate>
          <FormTextarea<FirstMessageValues>
            control={control}
            errors={formState.errors}
            name="body"
            label="Your message"
            placeholder={`Hi ${firstName}, we'd love to talk to you about a role…`}
            maxLength={MESSAGE_MAX}
            rows={5}
          />
        </form>
      </AppDialog>
    </>
  );
};

export const HireAction = function ({ publicRef, firstName, status, workspace, roleHint, className }: Props) {
  const [marking, setMarking] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const hire = workspace.hire;
  const { control, handleSubmit, formState } = useForm<HireMarkValues>({
    resolver: zodResolver(hireMarkSchema),
    defaultValues: { role_title: roleHint ?? "" },
  });
  const mark = useSubmitData<HireMarkValues>({
    url: API_ENDPOINTS.client.hires,
    getBody: (values) => ({ public_ref: publicRef, ...(values.role_title && { role_title: values.role_title }) }),
    onSuccessMessage: `We've asked ${firstName} to confirm`,
    onSuccess: () => setMarking(false),
  });
  const withdraw = useSubmitData<void>({
    url: API_ENDPOINTS.client.hire(publicRef),
    method: "delete",
    onSuccessMessage: "Hire withdrawn",
    onSuccess: () => setWithdrawing(false),
  });

  if (hire?.status === "CONFIRMED") {
    return (
      <div className="bg-success-50 border-success/25 rounded-[12px] border p-3 text-sm">
        <p className="flex items-center gap-2 font-bold">
          <PartyPopper className="size-4" /> {firstName} confirmed the hire
        </p>
        <p className="mt-0.5 text-[13px]">
          {hire.role_title ? `${hire.role_title} · ` : ""}Confirmed {formatDate(hire.responded_at ?? hire.marked_at)}.
          Their profile has left the pool.
        </p>
      </div>
    );
  }

  if (hire?.status === "PENDING") {
    return (
      <div className="bg-page rounded-[12px] border p-3 text-sm">
        <p className="font-bold">Waiting for {firstName} to confirm</p>
        <p className="text-muted-foreground mt-0.5 text-[13px]">
          {hire.marked_by ? `${hire.marked_by} marked` : "Marked"} them as hired {formatDate(hire.marked_at)}
          {hire.role_title ? ` as ${hire.role_title}` : ""}. Nothing changes until they confirm.
        </p>
        <Button variant="ghost" size="sm" className="mt-1.5 -ml-2 rounded-lg" onClick={() => setWithdrawing(true)}>
          <Undo2 /> Withdraw
        </Button>
        <ConfirmDialog
          isOpen={withdrawing}
          onOpenChange={setWithdrawing}
          title="Withdraw the hire?"
          description={`${firstName} will no longer be asked to confirm it.`}
          confirmLabel="Withdraw"
          icon={Undo2}
          onConfirm={() => withdraw.mutate()}
          isLoading={withdraw.isPending}
        />
      </div>
    );
  }

  if (status === "HIRED" || status === "REMOVED") return null;

  return (
    <>
      <Button variant="outline" className={className} onClick={() => setMarking(true)}>
        <PartyPopper /> Hired
      </Button>
      {hire?.status === "DECLINED" && (
        <p className="text-muted-foreground -mt-1 text-xs">
          {firstName} said they weren&apos;t hired ({formatDate(hire.responded_at ?? hire.marked_at)}).
        </p>
      )}
      <AppDialog
        isOpen={marking}
        onOpenChange={setMarking}
        title={`Did you hire ${firstName}?`}
        description={`We'll ask ${firstName} to confirm. When they do, their profile leaves the pool. There's no placement fee.`}
        isSubmitting={mark.isPending}
        primaryAction={{ label: "Ask them to confirm", form: "hire-form", isLoading: mark.isPending }}
      >
        <form id="hire-form" onSubmit={handleSubmit((values) => mark.mutate(values))} noValidate>
          <FormInput<HireMarkValues>
            control={control}
            errors={formState.errors}
            name="role_title"
            label="Role (optional)"
            placeholder="e.g. Senior Accountant"
            maxLength={80}
          />
        </form>
      </AppDialog>
    </>
  );
};

export const ReportCvButton = function ({ publicRef }: { publicRef: string }) {
  const [reporting, setReporting] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Report this CV"
        title="Report this CV"
        onClick={() => setReporting(true)}
      >
        <Flag />
      </Button>
      <ReportDialog
        isOpen={reporting}
        onOpenChange={setReporting}
        title="Report this CV"
        description="Our team reviews every report. The candidate isn't told who reported them."
        reasons={CV_REPORT_REASONS}
        url={API_ENDPOINTS.client.reports}
        extraBody={{ public_ref: publicRef }}
      />
    </>
  );
};
