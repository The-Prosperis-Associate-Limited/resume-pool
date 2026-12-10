import type { ChecklistKey } from "@/types/admin";
import type { OnboardingStep, ReviewKind } from "@/types/candidate";

export const REVIEW_KIND_LABELS: Record<ReviewKind, string> = {
  NEW: "New",
  RESUBMISSION: "Resubmission",
  CV_CHANGED: "CV changed",
  DETAILS_CHANGED: "Details changed",
};

export const CHECKLIST_STEP: Record<ChecklistKey, Exclude<OnboardingStep, "REVIEW">> = {
  real_person: "CV",
  photo_clear: "PERSONAL",
  contact_current: "PERSONAL",
  matches_cv: "EXPERIENCE",
  not_duplicate: "PERSONAL",
};

export const MIN_REASON_LENGTH = 15;

export const formatWait = (hours: number) =>
  hours < 1 ? "<1h" : hours < 72 ? `${hours}h` : `${Math.floor(hours / 24)}d`;

export const waitTone = (hours: number, targetHours: number) =>
  hours >= targetHours ? "text-destructive" : hours >= 24 ? "text-warn" : "text-muted-foreground";

export const ageBadge = (hours: number) =>
  hours >= 24
    ? "bg-danger-50 text-destructive"
    : hours >= 12
      ? "bg-warn-50 text-warn"
      : "bg-line-2 text-muted-foreground";

export const KIND_TONE: Record<ReviewKind, string> = {
  NEW: "text-brand-700",
  RESUBMISSION: "text-violet",
  CV_CHANGED: "text-info",
  DETAILS_CHANGED: "text-info",
};

export const DEFAULT_REASON: Record<ChecklistKey, string> = {
  real_person:
    "We could not read your CV clearly. Please upload a clean, typed copy rather than a photo or scan of a printout.",
  photo_clear: "Your photo needs to show your face clearly against a plain background, with no logos or text on it.",
  contact_current:
    "The phone number on your profile does not match the one on your CV. Please update one so they match.",
  matches_cv: "Some details in your profile do not match your CV. Please correct one so they agree.",
  not_duplicate:
    "This looks like a second profile for someone already on CVplace. Please sign in to your existing account instead.",
};

export const MISMATCH_TEMPLATES = ["Years of experience", "Job title", "Dates of a role", "Education"];

export const mismatchReason = (field: string) =>
  `Your profile and your CV disagree on: ${field.toLowerCase()}. Please correct one so they match.`;

export const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
