"use client";

import { Check, Eye } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppSheet } from "@/components/shared/app-sheet";
import { Logo } from "@/components/shared/logo";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCandidateProfile } from "@/hooks/use-candidate-profile";
import { fadeUp, SOFT_SPRING, SPRING } from "@/lib/motion";
import { AVAILABILITY_LABELS, formatNaira, JOB_TYPE_LABELS, ONBOARDING_STEPS, REVIEW_PATH } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import type { CandidateProfileResponse, OnboardingStep } from "@/types/candidate";
import { CandidatePreviewPanel } from "./candidate-preview-card";

const summaryFor = (step: OnboardingStep, { profile, preview }: CandidateProfileResponse): string | null => {
  switch (step) {
    case "PERSONAL":
      return (
        [
          profile.personal.first_name && `${profile.personal.first_name} ${profile.personal.last_name ?? ""}`.trim(),
          profile.personal.city,
        ]
          .filter(Boolean)
          .join(" · ") || null
      );
    case "HEADLINE":
      return profile.headline.headline;
    case "EXPERIENCE":
      return profile.experience.has_no_experience
        ? "No experience yet"
        : profile.experience.experiences.length
          ? `${profile.experience.experiences.length} role${profile.experience.experiences.length === 1 ? "" : "s"} · ${Math.floor(preview.months_experience / 12)} yrs`
          : null;
    case "EDUCATION":
      return (
        [profile.education.educations[0]?.qualification, profile.education.certifications[0]?.name]
          .filter(Boolean)
          .join(" · ") || null
      );
    case "SKILLS":
      return profile.skills.skills.length ? `${profile.skills.skills.length} skills` : null;
    case "PREFERENCES":
      return profile.preferences.job_types.length && profile.preferences.salary_min !== null
        ? `${JOB_TYPE_LABELS[profile.preferences.job_types[0]]} · ${formatNaira(profile.preferences.salary_min)}–${formatNaira(profile.preferences.salary_max ?? 0)}`
        : profile.preferences.availability && AVAILABILITY_LABELS[profile.preferences.availability];
    case "CV":
      return profile.cv
        ? profile.cv.source === "BUILT"
          ? "Built from your profile"
          : profile.cv.file_name
        : "PDF or Word, up to 5 MB";
    case "PRIVACY":
      return profile.privacy.hidden_companies.length
        ? `Hidden from ${profile.privacy.hidden_companies.length}`
        : "Hide from companies";
    default:
      return null;
  }
};

const stepFor = (pathname: string): OnboardingStep | null =>
  pathname === REVIEW_PATH ? "REVIEW" : (ONBOARDING_STEPS.find((entry) => entry.path === pathname)?.step ?? null);

const CurrentPill = function () {
  return (
    <motion.span
      layoutId="onboarding-current"
      transition={SPRING}
      className="ring-border absolute -inset-x-2.5 -inset-y-2 rounded-xl bg-white shadow-xs ring-1"
    />
  );
};

interface Props {
  children: React.ReactNode;
}

export const OnboardingShell = function ({ children }: Props) {
  const step = stepFor(usePathname());
  const { data } = useCandidateProfile();
  const router = useRouter();
  const [previewOpen, setPreviewOpen] = useState(false);

  const total = ONBOARDING_STEPS.length;
  const currentIndex = step === "REVIEW" ? total : ONBOARDING_STEPS.findIndex((entry) => entry.step === step);
  const reached = data
    ? data.profile.onboarding_step === "REVIEW"
      ? total
      : ONBOARDING_STEPS.findIndex((entry) => entry.step === data.profile.onboarding_step)
    : 0;
  const status = data?.profile.status;
  const locked = status === "PENDING" || status === "REMOVED";
  const editingListed = status === "LIVE" || status === "PAUSED" || status === "HIRED";

  useEffect(() => {
    if (step && (locked || (editingListed && step === "REVIEW"))) router.replace("/candidate");
  }, [step, locked, editingListed, router]);

  if (!step) return children;

  const percent = Math.round((Math.min(currentIndex + 1, total) / total) * 100);
  const label = step === "REVIEW" ? "Review & submit" : ONBOARDING_STEPS[currentIndex].label;

  return (
    <div className="bg-page min-h-dvh">
      <header className="sticky top-0 z-20 border-b bg-white/85 backdrop-blur-md">
        <div className="flex h-15 items-center justify-between gap-4 px-4 sm:h-17 sm:px-7">
          <Logo href="/candidate" />
          <div className="hidden max-w-100 flex-1 items-center gap-3 md:flex">
            <span className="text-sm font-bold whitespace-nowrap">
              {step === "REVIEW" ? "Review" : `Step ${currentIndex + 1} of ${total}`}
            </span>
            <span className="bg-line-2 h-2 flex-1 overflow-hidden rounded-full">
              <motion.i
                className="bg-primary block h-full rounded-full"
                initial={false}
                animate={{ width: `${percent}%` }}
                transition={SOFT_SPRING}
              />
            </span>
            <span className="text-muted-foreground w-9 text-right text-sm tabular-nums">{percent}%</span>
          </div>
          <div className="flex items-center gap-2">
            {data && (
              <Button variant="outline" size="sm" className="xl:hidden" onClick={() => setPreviewOpen(true)}>
                <Eye /> <span className="max-sm:sr-only">Preview</span>
              </Button>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href="/candidate">Save &amp; exit</Link>
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 pb-3 md:hidden">
          <span className="min-w-0 flex-1 truncate text-[13px]">
            <b>{step === "REVIEW" ? label : `Step ${currentIndex + 1} of ${total}`}</b>
            {step !== "REVIEW" && <span className="text-muted-foreground"> · {label}</span>}
          </span>
          <span className="bg-line-2 h-1.5 w-24 shrink-0 overflow-hidden rounded-full">
            <motion.i
              className="bg-primary block h-full rounded-full"
              initial={false}
              animate={{ width: `${percent}%` }}
              transition={SOFT_SPRING}
            />
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-320 grid-cols-[minmax(0,1fr)] items-start gap-7 px-4 pt-5 pb-16 sm:px-7 sm:pt-8 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_330px]">
        <LayoutGroup id="onboarding-rail">
          <ol className="sticky top-25 hidden pt-2 lg:block">
            {ONBOARDING_STEPS.map((entry, index) => {
              const done = data
                ? index < reached || (data.profile.onboarding_step === "REVIEW" && index !== currentIndex)
                : false;
              const now = index === currentIndex;
              const flagged = done && !now && !!data?.readiness.issues.some((issue) => issue.step === entry.step);
              const reachable = !locked && (index <= reached || done);
              const summary = data ? summaryFor(entry.step, data) : null;
              const body = (
                <>
                  {now && <CurrentPill />}
                  <span
                    className={cn(
                      "text-subtle relative z-1 grid size-7 shrink-0 place-items-center rounded-full border-2 bg-white text-xs font-bold transition-colors",
                      done && !now && !flagged && "border-primary bg-primary text-white",
                      flagged && "border-warn bg-warn-50 text-warn",
                      now &&
                        "border-primary text-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_14%,transparent)]",
                    )}
                  >
                    {flagged ? "!" : done && !now ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
                  </span>
                  <span className="relative min-w-0 pt-0.5">
                    <span
                      className={cn(
                        "block truncate text-sm",
                        (done || now) && "text-foreground",
                        now && "text-brand-700 font-bold",
                      )}
                    >
                      {entry.label}
                    </span>
                    {summary && <small className="text-subtle block truncate text-xs">{summary}</small>}
                  </span>
                </>
              );
              return (
                <li
                  key={entry.step}
                  className={cn(
                    "text-muted-foreground relative pb-5.5",
                    index < total - 1 &&
                      "before:bg-border before:absolute before:top-7.5 before:bottom-1 before:left-3.25 before:w-0.5 before:rounded-full before:transition-colors",
                    done && index < total - 1 && "before:bg-brand-600",
                  )}
                >
                  {reachable && !now ? (
                    <Link
                      href={editingListed ? `${entry.path}?from=profile` : entry.path}
                      className="relative flex gap-3 rounded-lg transition-opacity hover:opacity-80"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className="relative flex gap-3" aria-current={now ? "step" : undefined}>
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
            {!editingListed && (
              <li className="text-muted-foreground relative">
                {reached >= total && !locked ? (
                  <Link
                    href={REVIEW_PATH}
                    className={cn(
                      "relative flex items-center gap-3 text-sm",
                      step === "REVIEW" && "text-brand-700 font-bold",
                    )}
                  >
                    {step === "REVIEW" && <CurrentPill />}
                    <span
                      className={cn(
                        "relative z-1 grid size-7 place-items-center rounded-full border-2 bg-white",
                        step === "REVIEW" && "border-primary text-primary",
                      )}
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <span className="relative">Review &amp; submit</span>
                  </Link>
                ) : (
                  <span className="flex items-center gap-3 text-sm">
                    <span className="text-subtle grid size-7 place-items-center rounded-full border-2 bg-white">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    Review &amp; submit
                  </span>
                )}
              </li>
            )}
          </ol>
        </LayoutGroup>

        <div className="min-w-0">
          <motion.main
            key={step}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="rounded-[18px] border bg-white p-5 shadow-sm sm:p-8"
          >
            {editingListed && step !== "REVIEW" && (
              <Notice tone="warning" className="mb-5">
                Your profile is in the pool. Changing your CV, headline, experience or education takes it out until a
                reviewer checks it again. Skills, preferences and privacy change straight away.
              </Notice>
            )}
            {children}
          </motion.main>
        </div>

        <aside className="sticky top-25 hidden xl:block">
          {data ? (
            <CandidatePreviewPanel preview={data.preview} status={data.profile.status} />
          ) : (
            <Skeleton className="h-120 rounded-[22px]" />
          )}
        </aside>
      </div>

      {data && (
        <AppSheet
          isOpen={previewOpen}
          onOpenChange={setPreviewOpen}
          side="bottom"
          title="How employers see you"
          description="Your anonymised profile, as it shows in search"
          bodyClassName="p-4"
          hideHeader
        >
          <CandidatePreviewPanel preview={data.preview} status={data.profile.status} />
        </AppSheet>
      )}
    </div>
  );
};
