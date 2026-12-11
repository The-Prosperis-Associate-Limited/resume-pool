"use client";

import { CircleDashed, CircleCheck, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppInput } from "@/components/shared/app-input";

import { StepIssueList } from "@/components/onboarding/step-issue-list";
import { StepActions, StepHeader } from "@/components/onboarding/step-parts";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Notice } from "@/components/shared/notice";
import { useCandidateProfile, useOnboardingOptions } from "@/hooks/use-candidate-profile";
import { usePublicData } from "@/hooks/use-public-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { HayaSwitchDialog } from "@/components/onboarding/haya-switch-dialog";
import { errorMessage } from "@/lib/handle-errors";
import { showToast } from "@/lib/show-toast";
import type { APIErrorBody } from "@/types/response";
import { API_ENDPOINTS } from "@/lib/endpoints";
import {
  AVAILABILITY_LABELS,
  formatNaira,
  JOB_TYPE_LABELS,
  LANGUAGE_LEVEL_LABELS,
  ONBOARDING_STEPS,
  reviewTurnaround,
  WORK_MODE_LABELS,
} from "@/lib/onboarding";
import type { OnboardingStep, OwnProfile, DriverCheck } from "@/types/candidate";

const rowsFor = (profile: OwnProfile): Record<Exclude<OnboardingStep, "REVIEW">, React.ReactNode> => ({
  PERSONAL: [
    `${profile.personal.first_name ?? ""} ${profile.personal.last_name ?? ""}`.trim(),
    profile.personal.phone_no,
    [profile.personal.city, profile.personal.state].filter(Boolean).join(", "),
    profile.personal.photo_url ? "Photo added" : "No photo yet",
  ]
    .filter(Boolean)
    .join(" · "),
  HEADLINE: [profile.headline.headline, profile.headline.target_roles.join(", ")].filter(Boolean).join(" · "),
  EXPERIENCE: profile.experience.has_no_experience
    ? "No work experience yet"
    : profile.experience.experiences.map((entry) => `${entry.title}, ${entry.employer}`).join(" · "),
  EDUCATION: [
    ...profile.education.educations.map((entry) => `${entry.qualification}, ${entry.institution}`),
    ...profile.education.certifications.map((entry) => entry.name),
  ].join(" · "),
  SKILLS: [
    profile.skills.skills.join(", "),
    profile.skills.languages.map((entry) => `${entry.name} (${LANGUAGE_LEVEL_LABELS[entry.level]})`).join(", "),
  ]
    .filter(Boolean)
    .join(" · "),
  PREFERENCES: [
    profile.preferences.job_types.map((value) => JOB_TYPE_LABELS[value]).join(", "),
    profile.preferences.work_modes.map((value) => WORK_MODE_LABELS[value]).join(", "),
    profile.preferences.salary_min !== null &&
      `${formatNaira(profile.preferences.salary_min)}–${formatNaira(profile.preferences.salary_max ?? 0)} a month`,
    profile.preferences.availability && `Starts ${AVAILABILITY_LABELS[profile.preferences.availability].toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(" · "),
  CV: profile.cv ? (profile.cv.source === "BUILT" ? "Built from your profile" : profile.cv.file_name) : "",
  PRIVACY: profile.privacy.hidden_companies.length
    ? `Hidden from ${profile.privacy.hidden_companies.map((entry) => entry.name).join(", ")}`
    : "Visible to every subscribed company",
});

export default function ReviewStepPage() {
  const router = useRouter();
  const { data } = useCandidateProfile();
  const options = useOnboardingOptions();
  const { reviewHours } = usePublicData();
  const [consent, setConsent] = useState(false);
  const [failures, setFailures] = useState<NonNullable<APIErrorBody["errors"]>>([]);
  const [offer, setOffer] = useState<Extract<DriverCheck, { suggest: true }> | null>(null);
  const { user } = useSession();

  const { mutate, isPending } = useSubmitData<void>({
    url: API_ENDPOINTS.candidate.submit,
    getBody: () => ({ consent, consent_version: options?.consent.version }),
    onSuccessMessage: "Profile sent for review",
    onSuccess: () => router.replace("/candidate"),
    onError: (error) => {
      const body = error.response?.data as APIErrorBody | undefined;
      if (body?.code === "SUBMIT_STANDARDS_FAILED" && body.errors?.length) return setFailures(body.errors);
      showToast("error", errorMessage(error));
    },
  });

  const driverCheck = useSubmitData<void, { data: DriverCheck }>({
    url: API_ENDPOINTS.candidate.driverCheck,
    silent: true,
    skipRefetch: true,
    onSuccess: ({ data: result }) => (result.suggest ? setOffer(result) : mutate()),
    onError: () => mutate(),
  });

  const stay = useSubmitData<void>({
    url: API_ENDPOINTS.candidate.driverDecline,
    silent: true,
    skipRefetch: true,
    onSuccess: () => {
      setOffer(null);
      mutate();
    },
  });

  const rejection =
    data?.profile.status === "REJECTED" && data.review?.decision === "REJECTED" ? data.review.reasons : null;

  const issues = data?.readiness.issues ?? [];
  const rows = data ? rowsFor(data.profile) : null;

  return (
    <>
      <StepHeader
        step="REVIEW"
        title="Check everything, then submit"
        lead={`Our team reviews every profile before it goes live, usually ${reviewTurnaround(reviewHours)}. You'll get an email either way.`}
      />

      <Notice tone="danger" show={!!rejection?.length} className="mb-5">
        <p className="font-semibold">What our reviewer asked you to change</p>
        <StepIssueList items={rejection ?? []} />
      </Notice>

      <Notice tone="danger" show={failures.length > 0} className="mb-5">
        <p className="font-semibold">Fix these before you submit</p>
        <StepIssueList items={failures} />
      </Notice>

      <Notice tone="warning" show={issues.length > 0} className="mb-5">
        <p className="font-semibold">A few things to finish first</p>
        <StepIssueList items={issues} />
      </Notice>

      {rows && (
        <Stagger step={0.04} className="divide-line-2 divide-y rounded-[14px] border shadow-xs">
          {ONBOARDING_STEPS.map((entry) => (
            <StaggerItem key={entry.step} className="flex items-start gap-3 p-4">
              {rows[entry.step] && !issues.some((issue) => issue.step === entry.step) ? (
                <CircleCheck className="text-success mt-0.5 size-4.5 shrink-0" />
              ) : (
                <CircleDashed className="text-warn mt-0.5 size-4.5 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{entry.label}</p>
                <p className="text-muted-foreground mt-0.5 text-[13px] break-words">
                  {rows[entry.step] || <span className="text-warn">Not filled in yet</span>}
                </p>
              </div>
              <Link
                href={`${entry.path}?from=review`}
                className="text-primary hover:bg-brand-50 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold"
              >
                <Pencil className="size-3.5" /> Edit
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <div className="bg-brand-50 border-brand-600/15 mt-6 rounded-[14px] border p-4">
        <AppInput
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          label={options?.consent.text ?? "I agree to share my profile with subscribed companies."}
        />
      </div>

      <StepActions
        backHref={ONBOARDING_STEPS[7].path}
        label="Submit for review"
        isLoading={isPending || driverCheck.isPending}
        disabled={!consent || issues.length > 0 || !options}
        note="Hidden until approved"
        onClick={() => {
          setFailures([]);
          driverCheck.mutate();
        }}
      />

      {offer && (
        <HayaSwitchDialog
          isOpen={!!offer}
          onOpenChange={(open) => !open && setOffer(null)}
          reason={offer.reason}
          termsUrl={offer.terms_url}
          hasPassword={!!user?.has_password}
          isStaying={stay.isPending || isPending}
          onStay={() => stay.mutate()}
        />
      )}
    </>
  );
}
