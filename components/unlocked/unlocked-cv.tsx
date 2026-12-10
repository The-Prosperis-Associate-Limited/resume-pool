"use client";

import { Building2, CheckCircle2, Copy, FileText, GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { bullets, CvHero, CvSection, CvTopBar, Facts } from "@/components/pool/cv-parts";
import { ShortlistsCard, SimilarCard, TeamNotesCard } from "@/components/pool/cv-side-cards";
import { CvViewer } from "@/components/shared/cv-viewer";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HireAction, MessageAction, ReportCvButton } from "@/components/workspace/candidate-actions";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import {
  AVAILABILITY_LABELS,
  formatBytes,
  formatNaira,
  formatYears,
  JOB_TYPE_LABELS,
  LANGUAGE_LEVEL_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/onboarding";
import { showToast } from "@/lib/show-toast";
import type { UnlockedCv as UnlockedCvData } from "@/types/billing";
import type { APIResponse } from "@/types/response";

const monthLabel = (month: string | null) =>
  month
    ? new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

const unlockedWhen = (iso: string) => {
  const at = new Date(iso);
  const sameDay = at.toDateString() === new Date().toDateString();
  const time = at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return sameDay ? `today ${time}` : formatDate(iso);
};

const OUT_OF_POOL: Partial<Record<UnlockedCvData["status"], string>> = {
  PAUSED: "The candidate has paused their profile, so they may not be looking right now.",
  HIRED: "The candidate has marked themselves as hired.",
  PENDING: "The candidate is updating their profile; it's back in review.",
};

const copy = async (value: string, label: string) => {
  try {
    await navigator.clipboard.writeText(value);
    showToast("success", `${label} copied`);
  } catch {
    showToast("error", `Couldn't copy the ${label.toLowerCase()}`);
  }
};

const ContactRow = function ({
  icon: Icon,
  value,
  href,
  label,
}: {
  icon: typeof Phone;
  value: string;
  href: string;
  label: string;
}) {
  return (
    <li className="border-line-2 flex items-center gap-3 border-b border-dashed py-2.75 last:border-b-0">
      <span className="bg-brand-50 text-primary grid size-8.5 shrink-0 place-items-center rounded-[10px]">
        <Icon className="size-4" />
      </span>
      <a href={href} className="hover:text-primary min-w-0 flex-1 truncate text-sm font-bold tabular-nums">
        {value}
      </a>
      <Button variant="ghost" size="xs" onClick={() => copy(value, label)} aria-label={`Copy ${label.toLowerCase()}`}>
        <Copy /> Copy
      </Button>
    </li>
  );
};

export const UnlockedCv = function ({ publicRef }: { publicRef: string }) {
  const { data, error } = useGetData<APIResponse<UnlockedCvData>>({
    url: API_ENDPOINTS.client.unlockedCv(publicRef),
    silentErrors: true,
    retry: false,
  });
  const cv = data?.data;
  const name = cv ? [cv.personal.first_name, cv.personal.last_name].filter(Boolean).join(" ") : publicRef;

  const topBar = (
    <CvTopBar
      back={{ href: "/dashboard/unlocked", label: "Unlocked CVs" }}
      current={cv ? name : publicRef}
      actions={cv && <ReportCvButton publicRef={publicRef} />}
    />
  );

  if (error) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {topBar}
        <EmptyState
          art={<UnlockedCvArt className="size-28" />}
          title="This CV isn't available"
          description={error.message}
          action={
            <Button asChild>
              <Link href={`/dashboard/search/${publicRef}`}>Open the preview</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!cv) {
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

  const place = [cv.personal.city, cv.personal.state].filter(Boolean).join(", ");
  const firstName = cv.personal.first_name ?? "the candidate";
  const prefs = cv.preferences;
  const hireBlock = !!cv.workspace.hire && cv.workspace.hire.status !== "WITHDRAWN";
  const actionProps = {
    publicRef: cv.public_ref,
    firstName,
    status: cv.status,
    workspace: cv.workspace,
    roleHint: cv.target_roles[0] ?? null,
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {topBar}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Stagger step={0.07} className="grid min-w-0 gap-5">
          <StaggerItem className="overflow-hidden rounded-[22px] border bg-white shadow-sm">
            <CvHero>
              <div className="relative flex items-start gap-4">
                <InitialsAvatar
                  name={name}
                  src={cv.personal.photo_url}
                  size="xl"
                  className="max-sm:size-16 max-sm:text-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="bg-success-50 text-success inline-flex h-5.5 items-center gap-1.5 rounded-full px-2 text-[11.5px] font-bold">
                      <i className="bg-success size-1.5 rounded-full" />
                      Unlocked {cv.unlocked_by ? `by ${cv.unlocked_by.split(/\s+/)[0]}` : ""} ·{" "}
                      {unlockedWhen(cv.unlocked_at)}
                    </span>
                    {cv.status !== "LIVE" && <StatusBadge status={cv.status} />}
                  </div>
                  <h1 className="mt-2 text-xl font-extrabold tracking-[-0.035em] sm:text-[26px]">{name}</h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {[cv.headline ?? cv.target_roles[0], cv.public_ref, place].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
              {OUT_OF_POOL[cv.status] && (
                <Notice tone="info" className="relative mt-4">
                  {OUT_OF_POOL[cv.status]}
                </Notice>
              )}
              <Facts
                facts={[
                  ["Experience", cv.experiences.length ? formatYears(cv.months_experience) : "New to work"],
                  [
                    "Salary ask",
                    prefs.salary_min !== null && prefs.salary_max !== null
                      ? `${formatNaira(prefs.salary_min)}–${formatNaira(prefs.salary_max)}`
                      : "Not given",
                  ],
                  ["Available", prefs.availability ? AVAILABILITY_LABELS[prefs.availability] : "Not given"],
                  [
                    "Work type",
                    [
                      prefs.job_types.map((value) => JOB_TYPE_LABELS[value]).join(", "),
                      prefs.work_modes.map((value) => WORK_MODE_LABELS[value]).join(", "),
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Not given",
                  ],
                ]}
              />
            </CvHero>

            {cv.summary && (
              <CvSection title="Summary">
                <p className="text-ink-2 text-[14.5px] whitespace-pre-line">{cv.summary}</p>
              </CvSection>
            )}
            {!!cv.skills.length && (
              <CvSection title="Skills">
                <div className="flex flex-wrap gap-1.5">
                  {cv.skills.map((skill) => (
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
              {cv.experiences.length === 0 ? (
                <p className="text-muted-foreground text-sm">No work experience yet.</p>
              ) : (
                <ol className="grid gap-5">
                  {cv.experiences.map((role, index) => (
                    <li key={index} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3.5">
                      <span className="text-primary grid size-10 place-items-center rounded-[11px] border bg-white shadow-xs">
                        <Building2 className="size-4" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <b className="text-sm">{role.title}</b>
                          <span className="text-muted-foreground text-xs font-semibold">
                            {monthLabel(role.started_at)} – {role.is_current ? "now" : monthLabel(role.ended_at)}
                          </span>
                        </div>
                        <p className="text-muted-foreground text-[13px]">
                          <b className="text-ink-2">{role.employer}</b>
                          {role.location ? ` · ${role.location}` : ""}
                        </p>
                        {role.achievements && (
                          <ul className="text-ink-2 mt-2 list-disc pl-4.5 text-[13.5px] marker:text-slate-300">
                            {bullets(role.achievements).map((line, lineIndex) => (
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
            {(!!cv.educations.length || !!cv.certifications.length) && (
              <CvSection title="Education and certifications">
                <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                  {cv.certifications.map((entry, index) => (
                    <li key={`c-${index}`} className="flex gap-2">
                      <CheckCircle2 className="text-primary mt-0.5 size-4 shrink-0" />
                      <span>
                        <b>{entry.name}</b>
                        <span className="text-muted-foreground block text-xs">
                          {[entry.issuer, entry.year].filter(Boolean).join(", ") || "Certification"}
                        </span>
                      </span>
                    </li>
                  ))}
                  {cv.educations.map((entry, index) => (
                    <li key={`e-${index}`} className="flex gap-2">
                      <GraduationCap className="text-primary mt-0.5 size-4 shrink-0" />
                      <span>
                        <b>
                          {entry.qualification}
                          {entry.field_of_study ? ` ${entry.field_of_study}` : ""}
                        </b>
                        <span className="text-muted-foreground block text-xs">
                          {[entry.institution, entry.end_year, entry.grade].filter(Boolean).join(", ")}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </CvSection>
            )}
            {!!cv.languages.length && (
              <CvSection title="Languages">
                <p className="text-ink-2 text-sm">
                  {cv.languages.map((entry) => `${entry.name} (${LANGUAGE_LEVEL_LABELS[entry.level]})`).join(", ")}
                </p>
              </CvSection>
            )}
          </StaggerItem>

          {cv.cv && (
            <StaggerItem id="cv" className="scroll-mt-24 rounded-[22px] border bg-white p-3 shadow-sm sm:p-4">
              <CvViewer
                fileUrl={API_ENDPOINTS.client.unlockedCvFile(publicRef)}
                htmlUrl={API_ENDPOINTS.client.unlockedCvHtml(publicRef)}
                cv={cv.cv}
              />
            </StaggerItem>
          )}
        </Stagger>

        <Stagger step={0.07} delay={0.1} className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <StaggerItem>
            <Card id="contact" className="scroll-mt-24 gap-0 p-5">
              <h3 className="text-[15px] font-bold">Contact {firstName}</h3>
              <ul className="mt-2">
                {cv.personal.phone_no && (
                  <ContactRow
                    icon={Phone}
                    value={cv.personal.phone_no}
                    href={`tel:${cv.personal.phone_no}`}
                    label="Phone number"
                  />
                )}
                <ContactRow icon={Mail} value={cv.personal.email} href={`mailto:${cv.personal.email}`} label="Email" />
                {place && (
                  <li className="flex items-center gap-3 py-2.75">
                    <span className="bg-line-2 text-ink-2 grid size-8.5 shrink-0 place-items-center rounded-[10px]">
                      <MapPin className="size-4" />
                    </span>
                    <span className="text-sm font-semibold">{place}</span>
                  </li>
                )}
              </ul>
              {cv.cv && (
                <a
                  href="#cv"
                  className="bg-page hover:border-primary/40 mt-3 flex items-center gap-3 rounded-[14px] border border-dashed p-3 transition-colors"
                >
                  <span className="text-rose grid h-11.5 w-9.5 shrink-0 place-items-center rounded-[8px] bg-rose-50 text-[10px] font-extrabold">
                    {cv.cv.mime_type === "application/pdf" ? "PDF" : <FileText className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[13px]">{cv.cv.file_name}</b>
                    <span className="text-muted-foreground text-xs">
                      {[
                        cv.cv.pages ? `${cv.cv.pages} page${cv.cv.pages === 1 ? "" : "s"}` : null,
                        formatBytes(cv.cv.size_bytes),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </a>
              )}
              <div className="mt-4 flex gap-2">
                <MessageAction
                  publicRef={cv.public_ref}
                  firstName={firstName}
                  threadId={cv.workspace.thread_id}
                  className="flex-1"
                />
                {!hireBlock && <HireAction {...actionProps} />}
              </div>
              {hireBlock && (
                <div className="mt-3 grid gap-2">
                  <HireAction {...actionProps} />
                </div>
              )}
              <p className="text-muted-foreground mt-4 border-t pt-3.5 text-xs">
                The candidate was told your company unlocked their CV. It stays available to your team, even after your
                plan ends.
              </p>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <ShortlistsCard publicRef={cv.public_ref} />
          </StaggerItem>
          <StaggerItem>
            <TeamNotesCard publicRef={cv.public_ref} />
          </StaggerItem>
          <StaggerItem>
            <SimilarCard publicRef={cv.public_ref} basePath="/dashboard/search" />
          </StaggerItem>
        </Stagger>
      </div>
    </div>
  );
};

export const UnlockedCvRoute = function () {
  const { ref } = useParams<{ ref: string }>();

  return <UnlockedCv key={ref} publicRef={ref} />;
};
