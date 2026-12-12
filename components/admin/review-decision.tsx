"use client";

import {
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Info,
  Mail,
  Phone,
  Plus,
  ScanFace,
  Trash2,
  UserRound,
  Users,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Collapse } from "@/components/motion/motion-primitives";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { shake, SPRING } from "@/lib/motion";
import { ONBOARDING_STEPS } from "@/lib/onboarding";
import { CHECKLIST_STEP, DEFAULT_REASON, MIN_REASON_LENGTH, MISMATCH_TEMPLATES, mismatchReason } from "@/lib/review";
import { showToast } from "@/lib/show-toast";
import { cn } from "@/lib/utils";
import type { ChecklistKey, ReviewDetail } from "@/types/admin";
import type { ReviewReason } from "@/types/candidate";
import { Block, ReviewHistory } from "./review-facts";
import { Kbd, useReviewQueue } from "./review-queue";

const ICONS: Record<ChecklistKey, LucideIcon> = {
  real_person: UserRound,
  photo_clear: ScanFace,
  contact_current: Phone,
  matches_cv: BriefcaseBusiness,
  not_duplicate: Users,
};

interface Check {
  value: boolean | null;
  why: string;
}

interface Extra {
  id: number;
  step: ReviewReason["step"];
  message: string;
}

interface Props {
  profileId: string;
  detail: ReviewDetail;
  readOnly: boolean;
  facts: React.ReactNode;
}

let nextId = 1;

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && !!target.closest("input, textarea, select, [contenteditable], [role=dialog]");

export const ReviewDecision = function ({ profileId, detail, readOnly, facts }: Props) {
  const router = useRouter();
  const { afterDecision, markDecided } = useReviewQueue();
  const first = detail.profile.personal.first_name ?? "the candidate";
  const hasPhoto = !!detail.profile.personal.photo_url;
  const [checks, setChecks] = useState<Record<ChecklistKey, Check>>(() => ({
    real_person: { value: null, why: DEFAULT_REASON.real_person },
    photo_clear: { value: hasPhoto ? null : true, why: DEFAULT_REASON.photo_clear },
    contact_current: { value: null, why: DEFAULT_REASON.contact_current },
    matches_cv: { value: null, why: DEFAULT_REASON.matches_cv },
    not_duplicate: { value: detail.duplicates.length ? null : true, why: DEFAULT_REASON.not_duplicate },
  }));
  const [extras, setExtras] = useState<Extra[]>([]);
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [shaking, setShaking] = useState<string | null>(null);
  const next = useRef("/admin/reviews");
  const pending = detail.profile.status === "PENDING" && !!detail.review;
  const editable = pending && !readOnly;

  const items = detail.checklist_items;
  const failed = items.filter(({ key }) => checks[key]?.value === false);
  const open = items.filter(({ key }) => checks[key]?.value === null).length;
  const reasons: (ReviewReason & { id: string })[] = [
    ...failed.map(({ key }) => ({ id: key, step: CHECKLIST_STEP[key], message: checks[key].why.trim() })),
    ...extras.map((extra) => ({ id: `extra-${extra.id}`, step: extra.step, message: extra.message.trim() })),
  ];
  const canApprove =
    editable && open === 0 && failed.length === 0 && extras.length === 0 && detail.current_checks.failures.length === 0;
  const canReject = editable && reasons.length > 0;

  const decide = useSubmitData<"APPROVED" | "REJECTED">({
    url: API_ENDPOINTS.admin.review(profileId),
    method: "patch",
    getBody: (decision) => ({
      decision,
      checklist: Object.fromEntries(items.map(({ key }) => [key, checks[key]?.value === true])),
      ...(decision === "REJECTED" && { reasons: reasons.map(({ step, message }) => ({ step, message })) }),
      internal_note: note.trim() || undefined,
    }),
    onSuccessMessage: (decision) =>
      decision === "APPROVED"
        ? `${detail.profile.public_ref} is live in the pool. ${first} has been told.`
        : `Sent back to ${first} with ${reasons.length} reason${reasons.length === 1 ? "" : "s"}.`,
    onSuccess: () => {
      setConfirming(false);
      if (detail.review) markDecided(detail.review.id);
      router.push(next.current);
    },
  });

  const set = (key: ChecklistKey, patch: Partial<Check>) =>
    setChecks((current) => ({ ...current, [key]: { ...current[key], ...patch } }));

  const approve = () => {
    if (!canApprove || decide.isPending) return;
    next.current = afterDecision(profileId);
    decide.mutate("APPROVED");
  };

  const reject = () => {
    if (!canReject || decide.isPending) return;
    const short = reasons.find((reason) => reason.message.length < MIN_REASON_LENGTH);
    if (short) {
      setShaking(short.id);
      showToast("error", `Every reason needs at least ${MIN_REASON_LENGTH} characters the candidate can act on`);
      return;
    }
    next.current = afterDecision(profileId);
    setConfirming(true);
  };

  const keys = useRef({ approve, reject });

  useEffect(() => {
    keys.current = { approve, reject };
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === "a") keys.current.approve();
      if (key === "r") keys.current.reject();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hint = !pending
    ? "This profile isn't waiting for review."
    : readOnly
      ? "Your admin role can read reviews but not decide them."
      : reasons.length
        ? `${reasons.length} reason${reasons.length === 1 ? "" : "s"} will go to ${first}`
        : detail.current_checks.failures.length
          ? "A submit check fails: send it back with a reason"
          : open
            ? `Tick ${open} more check${open === 1 ? "" : "s"} to approve`
            : "Approving puts the profile in the pool straight away";

  return (
    <>
      <div className="min-h-0 flex-1 xl:overflow-y-auto">
        {facts}

        <Block
          title="Your checklist"
          aside={
            <span className="text-muted-foreground text-[11px] font-semibold tracking-normal normal-case">
              {items.length - open} of {items.length}
            </span>
          }
        >
          <div className="grid gap-2">
            {items.map(({ key, label }) => {
              const check = checks[key];
              const Icon = ICONS[key];
              const auto = key === "photo_clear" && !hasPhoto;
              return (
                <ChecklistRow
                  key={key}
                  shake={shaking === key}
                  onShaken={() => setShaking(null)}
                  className={cn(
                    check.value === false && "border-destructive/30 bg-danger-50/40",
                    check.value === true && "border-success/40",
                  )}
                >
                  <div className="flex items-center gap-2.5 py-2.5 pr-2.5 pl-3 text-[13px] font-semibold">
                    <Icon className="text-subtle size-4 shrink-0" />
                    <span className="min-w-0 flex-1">
                      {label}
                      {auto && (
                        <span className="text-muted-foreground block text-xs font-normal">No photo uploaded</span>
                      )}
                    </span>
                    {([true, false] as const).map((value) => (
                      <motion.button
                        key={String(value)}
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        transition={SPRING}
                        disabled={!editable || auto}
                        aria-pressed={check.value === value}
                        aria-label={`${label}: ${value ? "passes" : "fails"}`}
                        onClick={() => set(key, { value: check.value === value ? null : value })}
                        className={cn(
                          "text-subtle hover:text-ink-2 grid size-7.5 place-items-center rounded-[9px] border bg-white transition-colors disabled:opacity-50",
                          check.value === value && value && "border-success bg-success text-white hover:text-white",
                          check.value === value &&
                            !value &&
                            "border-destructive bg-destructive text-white hover:text-white",
                        )}
                      >
                        {value ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                      </motion.button>
                    ))}
                  </div>
                  <Collapse show={check.value === false}>
                    <div className="px-3 pb-3">
                      <label
                        htmlFor={`reason-${key}`}
                        className="text-destructive mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold"
                      >
                        <Info className="size-3.5" /> Reason {first} will see
                      </label>
                      <textarea
                        id={`reason-${key}`}
                        value={check.why}
                        rows={3}
                        maxLength={500}
                        disabled={!editable}
                        onChange={(event) => set(key, { why: event.target.value })}
                        className="focus:border-destructive min-h-21 w-full resize-y rounded-[10px] border bg-white p-2.5 text-[13px] outline-none"
                      />
                      {key === "matches_cv" && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {MISMATCH_TEMPLATES.map((field) => (
                            <button
                              key={field}
                              type="button"
                              disabled={!editable}
                              onClick={() => set(key, { why: mismatchReason(field) })}
                              className="hover:border-faint h-6 rounded-full border bg-white px-2.5 text-[11.5px] font-semibold transition-colors"
                            >
                              {field}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </Collapse>
                </ChecklistRow>
              );
            })}
          </div>

          <AnimatePresence initial={false}>
            {extras.map((extra, index) => (
              <motion.div
                key={extra.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING}
                className="mt-2"
              >
                <ChecklistRow
                  shake={shaking === `extra-${extra.id}`}
                  onShaken={() => setShaking(null)}
                  className="border-destructive/30 bg-danger-50/40 p-3"
                >
                  <div className="flex items-center gap-2">
                    <select
                      value={extra.step}
                      aria-label={`Step for extra reason ${index + 1}`}
                      onChange={(event) =>
                        setExtras((current) =>
                          current.map((entry) =>
                            entry.id === extra.id ? { ...entry, step: event.target.value as Extra["step"] } : entry,
                          ),
                        )
                      }
                      className="h-8 min-w-0 flex-1 rounded-lg border bg-white px-2 text-[13px] font-semibold"
                    >
                      {ONBOARDING_STEPS.map((entry) => (
                        <option key={entry.step} value={entry.step}>
                          {entry.label}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove extra reason ${index + 1}`}
                      onClick={() => setExtras((current) => current.filter((entry) => entry.id !== extra.id))}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <textarea
                    value={extra.message}
                    rows={3}
                    maxLength={500}
                    aria-label={`Extra reason ${index + 1}`}
                    placeholder="Tell them exactly what to change."
                    onChange={(event) =>
                      setExtras((current) =>
                        current.map((entry) =>
                          entry.id === extra.id ? { ...entry, message: event.target.value } : entry,
                        ),
                      )
                    }
                    className="focus:border-destructive mt-2 w-full resize-y rounded-[10px] border bg-white p-2.5 text-[13px] outline-none"
                  />
                </ChecklistRow>
              </motion.div>
            ))}
          </AnimatePresence>

          {editable && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-muted-foreground mt-2"
              onClick={() => setExtras((current) => [...current, { id: nextId++, step: "CV", message: "" }])}
            >
              <Plus /> Add another reason
            </Button>
          )}
        </Block>

        <Block
          title="Internal note"
          aside={<span className="text-[11px] font-semibold tracking-normal normal-case">Admins only</span>}
        >
          <textarea
            value={note}
            rows={2}
            maxLength={1000}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Called to confirm the dates"
            aria-label="Internal note"
            disabled={!editable}
            className="bg-page focus:border-primary w-full resize-y rounded-[10px] border p-2.5 text-[13px] outline-none"
          />
        </Block>

        <ReviewHistory detail={detail} />
      </div>

      <div className="bg-page/95 sticky bottom-0 z-10 grid grid-cols-[1fr_1.4fr] gap-2.5 border-t px-4 py-3.5 shadow-[0_-10px_30px_-18px_rgb(15_23_42/0.4)] backdrop-blur-md sm:px-5 xl:static xl:shadow-none">
        <Button variant="destructive" className="h-11" disabled={!canReject || decide.isPending} onClick={reject}>
          <XCircle /> Reject{reasons.length > 1 ? ` (${reasons.length})` : ""}
          <Kbd className="border-destructive/30 text-destructive ml-1 max-sm:hidden">R</Kbd>
        </Button>
        <Button
          className="h-11"
          disabled={!canApprove || decide.isPending}
          isLoading={decide.isPending && decide.variables === "APPROVED"}
          onClick={approve}
        >
          <CheckCircle2 /> Approve
          <Kbd className="ml-1 border-white/20 bg-white/15 text-inherit shadow-none max-sm:hidden">A</Kbd>
        </Button>
        <p className="text-muted-foreground col-span-2 min-h-4 text-center text-[11.5px]">{hint}</p>
      </div>

      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={`Send this back to ${first}?`}
        description="The profile leaves the queue and stays out of the pool until they fix it and resubmit."
        icon={XCircle}
        confirmVariant="destructive"
        confirmLabel="Send back"
        cancelLabel="Keep reviewing"
        isLoading={decide.isPending}
        onConfirm={() => decide.mutate("REJECTED")}
      >
        <div className="overflow-hidden rounded-2xl border">
          <div className="from-brand-50 border-line-2 border-b bg-linear-to-br to-white px-4 py-3">
            <p className="text-muted-foreground text-xs font-semibold">What they will see, word for word</p>
            <b className="text-[13.5px]">Your profile needs a few changes before it goes live</b>
          </div>
          <ol className="text-ink-2 grid list-decimal gap-2 py-3.5 pr-4 pl-8 text-[13px]">
            {reasons.map((reason) => (
              <li key={reason.id}>
                <b>{ONBOARDING_STEPS.find((entry) => entry.step === reason.step)?.label}:</b> {reason.message}
              </li>
            ))}
          </ol>
        </div>
        <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-xs">
          <Mail className="size-3.5" /> Sent in the app and by email. Your internal note is not included.
        </p>
      </ConfirmDialog>
    </>
  );
};

const ChecklistRow = function ({
  shake: shaking,
  onShaken,
  className,
  children,
}: {
  shake: boolean;
  onShaken: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const controls = useAnimationControls();

  useEffect(() => {
    if (!shaking) return;
    void controls.start(shake).then(onShaken);
  }, [shaking, controls, onShaken]);

  return (
    <motion.div animate={controls} className={cn("rounded-[14px] border transition-colors", className)}>
      {children}
    </motion.div>
  );
};
