"use client";

import { Building2, CheckCircle2, GraduationCap, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PoolSearchArt } from "@/components/illustrations/empty-art";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { API_ENDPOINTS } from "@/lib/endpoints";
import {
  AVAILABILITY_LABELS,
  formatNaira,
  formatYears,
  JOB_TYPE_LABELS,
  LANGUAGE_LEVEL_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/onboarding";
import { formatDuration, listedAgo } from "@/lib/pool";
import type { CandidatePreview } from "@/types/candidate";
import type { APIResponse } from "@/types/response";
import {
  bullets,
  CvHero,
  CvSection,
  CvTopBar,
  Facts,
  LockedContactCard,
  UnlockWall,
  usePoolNeighbours,
} from "./cv-parts";
import { ShortlistsCard, SimilarCard, TeamNotesCard } from "./cv-side-cards";
import { MatchRing, titleOf } from "./pool-result-card";

const workType = (preview: CandidatePreview) =>
  [
    preview.job_types.map((value) => JOB_TYPE_LABELS[value]).join(", "),
    preview.work_modes.map((value) => WORK_MODE_LABELS[value]).join(", "),
  ]
    .filter(Boolean)
    .join(" · ") || "Not given";

export const PoolPreview = function ({ publicRef, basePath }: { publicRef: string; basePath: string }) {
  const router = useRouter();
  const role = useViewerRole();
  const neighbours = usePoolNeighbours(publicRef, basePath);
  const { data, error } = useGetData<APIResponse<CandidatePreview>>({
    url: API_ENDPOINTS.pool.candidate(publicRef),
    silentErrors: true,
    retry: false,
  });
  const preview = data?.data;
  const fullCv = `/dashboard/unlocked/${publicRef}`;

  useEffect(() => {
    if (preview?.unlocked && role === "CLIENT") router.replace(fullCv);
  }, [preview?.unlocked, role, router, fullCv]);

  const topBar = (
    <CvTopBar
      back={{ href: neighbours.back, label: basePath === "/pool" ? "Browse talent" : "Search talent" }}
      current={publicRef}
      previous={neighbours.previous}
      next={neighbours.next}
    />
  );

  if (error) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {topBar}
        <EmptyState
          art={<PoolSearchArt className="size-28" />}
          title="This profile isn't in the pool"
          description="The candidate may have paused their profile, been hired, or be updating it for review."
          action={
            <Button asChild>
              <Link href={basePath}>Browse the pool</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!preview || (preview.unlocked && role === "CLIENT")) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {topBar}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-[480px] rounded-[22px]" />
          <Skeleton className="h-72 rounded-[22px]" />
        </div>
      </div>
    );
  }

  const title = titleOf(preview);
  const place = [preview.location.city, preview.location.state].filter(Boolean).join(", ");
  const onUnlocked = () => router.push(fullCv);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {topBar}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Stagger step={0.07} className="min-w-0">
          <StaggerItem className="overflow-hidden rounded-[22px] border bg-white shadow-sm">
            <CvHero>
              <div className="relative flex items-start gap-4">
                <AnonAvatar className="size-16 shrink-0 sm:size-19" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="bg-brand-50 text-brand-700 inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-[11.5px] font-bold">
                      <Lock className="size-3" /> Anonymised preview
                    </span>
                    <span className="text-brand-700 inline-flex h-5.5 items-center gap-1 rounded-full bg-white px-2 text-[11.5px] font-bold shadow-xs">
                      <ShieldCheck className="size-3.5" /> Reviewed by Prosperis
                    </span>
                    {preview.hired && <StatusBadge status="HIRED" />}
                  </div>
                  <h1 className="mt-2 text-xl font-extrabold tracking-[-0.035em] sm:text-[26px]">{title}</h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {[preview.public_ref, place, listedAgo(preview.listed_at).toLowerCase()]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {neighbours.match !== null && (
                  <span className="hidden sm:block">
                    <MatchRing value={neighbours.match} size={70} />
                  </span>
                )}
              </div>
              <Facts
                facts={[
                  ["Experience", preview.roles.length ? formatYears(preview.months_experience) : "New to work"],
                  [
                    "Salary ask",
                    preview.salary
                      ? `${formatNaira(preview.salary.min)}–${formatNaira(preview.salary.max)}`
                      : "Not given",
                  ],
                  ["Available", preview.availability ? AVAILABILITY_LABELS[preview.availability] : "Not given"],
                  ["Work type", workType(preview)],
                ]}
              />
            </CvHero>

            {preview.summary && (
              <CvSection title="Summary">
                <p className="text-ink-2 text-[14.5px] whitespace-pre-line">{preview.summary}</p>
              </CvSection>
            )}
            {!!preview.skills.length && (
              <CvSection title="Skills">
                <div className="flex flex-wrap gap-1.5">
                  {preview.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-ink-2 rounded-full border bg-white px-2.75 py-1 text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </CvSection>
            )}
            <CvSection title="Experience">
              {preview.roles.length === 0 ? (
                <p className="text-muted-foreground text-sm">No work experience yet.</p>
              ) : (
                <ol className="grid gap-5">
                  {preview.roles.map((entry, index) => (
                    <li key={index} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3.5">
                      <span className="text-primary grid size-10 place-items-center rounded-[11px] border bg-white shadow-xs">
                        <Building2 className="size-4" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <b className="text-sm">{entry.title}</b>
                          <span className="text-muted-foreground text-xs font-semibold">
                            {formatDuration(entry.months)}
                            {entry.is_current && " · current"}
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
                          <span aria-hidden className="preview-redacted inline-block h-2.75 w-28 rounded-[5px]" />
                          <span className="sr-only">Employer hidden until unlocked</span>
                        </p>
                        {entry.achievements && (
                          <ul className="text-ink-2 marker:text-subtle mt-2 list-disc pl-4.5 text-[13.5px]">
                            {bullets(entry.achievements).map((line, lineIndex) => (
                              <li key={lineIndex} className="my-0.5">
                                {line}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CvSection>
            {(!!preview.qualifications.length || !!preview.certifications.length) && (
              <CvSection title="Education and certifications">
                <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                  {preview.certifications.map((entry, index) => (
                    <li key={`c-${index}`} className="flex gap-2">
                      <CheckCircle2 className="text-primary mt-0.5 size-4 shrink-0" />
                      <span>
                        <b>{entry.name}</b>
                        {entry.issuer && <span className="text-muted-foreground block text-xs">{entry.issuer}</span>}
                      </span>
                    </li>
                  ))}
                  {preview.qualifications.map((entry, index) => (
                    <li key={`q-${index}`} className="flex gap-2">
                      <GraduationCap className="text-primary mt-0.5 size-4 shrink-0" />
                      <span>
                        <b>
                          {entry.qualification}
                          {entry.field_of_study ? ` ${entry.field_of_study}` : ""}
                        </b>
                        <span className="text-muted-foreground block text-xs">Institution hidden until unlocked</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </CvSection>
            )}
            {!!preview.languages.length && (
              <CvSection title="Languages">
                <p className="text-ink-2 text-sm">
                  {preview.languages.map((entry) => `${entry.name} (${LANGUAGE_LEVEL_LABELS[entry.level]})`).join(", ")}
                </p>
              </CvSection>
            )}

            <UnlockWall publicRef={publicRef} title={title} onUnlocked={onUnlocked} hired={preview.hired} />
          </StaggerItem>
        </Stagger>

        <Stagger step={0.07} delay={0.1} className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <StaggerItem>
            <LockedContactCard publicRef={publicRef} title={title} onUnlocked={onUnlocked} hired={preview.hired} />
          </StaggerItem>
          {role === "CLIENT" && (
            <>
              <StaggerItem>
                <ShortlistsCard publicRef={publicRef} />
              </StaggerItem>
              <StaggerItem>
                <TeamNotesCard publicRef={publicRef} />
              </StaggerItem>
            </>
          )}
          <StaggerItem>
            <SimilarCard publicRef={publicRef} basePath={basePath} />
          </StaggerItem>
        </Stagger>
      </div>
    </div>
  );
};
