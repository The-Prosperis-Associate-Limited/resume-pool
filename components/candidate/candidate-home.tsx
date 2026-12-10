"use client";

import { ArrowRight, Clock, FileCheck2, Hourglass, PenLine } from "lucide-react";
import Link from "next/link";
import { ProfileBuilderArt, ReviewQueueArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CandidatePreviewPanel } from "@/components/onboarding/candidate-preview-card";
import { StepIssueList } from "@/components/onboarding/step-issue-list";
import { StatusBadge } from "@/components/shared/status-badge";
import { CandidateDashboard } from "./dashboard/candidate-dashboard";
import { HireRequests } from "./hire-requests";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useCandidateProfile } from "@/hooks/use-candidate-profile";
import { useHydrated } from "@/hooks/use-hydrated";
import { greeting } from "@/lib/dashboard";
import { usePublicData } from "@/hooks/use-public-data";
import { ONBOARDING_STEPS, reviewTurnaround } from "@/lib/onboarding";
import type { CandidateProfileResponse } from "@/types/candidate";

const Hero = function ({ data }: { data: CandidateProfileResponse }) {
  const turnaround = reviewTurnaround(usePublicData().reviewHours);
  const { profile } = data;
  const name = profile.personal.first_name ?? "there";

  if (profile.status === "UNSUBMITTED") {
    const reached =
      profile.onboarding_step === "REVIEW"
        ? ONBOARDING_STEPS.length
        : ONBOARDING_STEPS.findIndex((entry) => entry.step === profile.onboarding_step);
    const percent = Math.round((reached / ONBOARDING_STEPS.length) * 100);
    return (
      <div className="flex flex-col gap-5 rounded-[22px] border bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
        <ProfileBuilderArt className="size-24 shrink-0" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-[-0.035em]">Welcome, {name}</h1>
          <p className="text-muted-foreground mt-1">
            Finish your profile so companies can find you. Every step saves as you go.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <Progress value={percent} className="h-2 max-w-72" />
            <span className="text-muted-foreground text-sm tabular-nums">{percent}%</span>
          </div>
          <Button asChild size="lg" className="mt-5">
            <Link href="/candidate/onboarding">
              {reached ? "Continue my profile" : "Start my profile"} <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (profile.status === "PENDING") {
    const changed = data.review?.kind === "CV_CHANGED" || data.review?.kind === "DETAILS_CHANGED";
    return (
      <div className="flex flex-col gap-5 rounded-[22px] border bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
        <ReviewQueueArt className="size-24 shrink-0" />
        <div className="min-w-0 flex-1">
          <StatusBadge status="PENDING" />
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-[-0.035em]">
            {changed ? "Your changes are with our reviewers" : "Your profile is with our reviewers"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {changed
              ? `You changed your ${data.review?.kind === "CV_CHANGED" ? "CV" : "core details"}, so your profile is out of the pool until a reviewer checks it, usually ${turnaround}.`
              : `We check every profile and CV by hand, usually ${turnaround}. We'll email you the moment it's live, or tell you exactly what to change.`}
          </p>
          <ul className="text-ink-2 [&_svg]:text-primary mt-4 grid gap-2 text-sm [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_svg]:size-4">
            <li>
              <FileCheck2 /> Submitted{" "}
              {profile.submitted_at
                ? new Date(profile.submitted_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : ""}
            </li>
            <li>
              <Hourglass /> Reviewed {turnaround}
            </li>
            <li>
              <Clock /> Your public reference is <b>{profile.public_ref}</b>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  if (profile.status === "REJECTED") {
    return (
      <div className="border-destructive/25 rounded-[22px] border bg-white p-6 shadow-sm sm:p-7">
        <StatusBadge status="REJECTED" />
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-[-0.035em]">Your profile needs a few changes</h1>
        <p className="text-muted-foreground mt-1">
          Fix what our reviewer flagged and resubmit. It goes straight back into the queue.
        </p>
        {!!data.review?.reasons?.length && (
          <div className="border-destructive/20 bg-danger-50 text-ink mt-4 rounded-[14px] border p-4 text-sm">
            <StepIssueList items={data.review.reasons} />
          </div>
        )}
        <Button asChild size="lg" className="mt-5">
          <Link href="/candidate/onboarding/review">
            <PenLine /> Fix my profile
          </Link>
        </Button>
      </div>
    );
  }

  return null;
};

const DASHBOARD_STATUSES = new Set(["LIVE", "PAUSED", "HIRED", "REMOVED"]);

const Greeting = function ({ name }: { name: string | null }) {
  const hydrated = useHydrated();
  return (
    <div>
      <p className="text-muted-foreground text-sm" suppressHydrationWarning>
        {hydrated ? new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : " "}
      </p>
      <h1 className="text-2xl font-extrabold tracking-tight" suppressHydrationWarning>
        {hydrated ? greeting() : "Hello"}, {name ?? "there"}
      </h1>
    </div>
  );
};

export const CandidateHome = function () {
  const { data } = useCandidateProfile();

  if (!data) {
    return (
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Skeleton className="h-56 rounded-[22px]" />
        <Skeleton className="h-96 rounded-[22px]" />
      </div>
    );
  }

  if (DASHBOARD_STATUSES.has(data.profile.status)) {
    return (
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-5">
        <Greeting name={data.profile.personal.first_name} />
        <CandidateDashboard profile={data} />
      </div>
    );
  }

  return (
    <Stagger step={0.08} className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid gap-4 empty:hidden lg:col-span-2">
        <HireRequests />
      </div>
      <StaggerItem>
        <Hero data={data} />
      </StaggerItem>
      <StaggerItem>
        <CandidatePreviewPanel preview={data.preview} status={data.profile.status} />
      </StaggerItem>
    </Stagger>
  );
};
