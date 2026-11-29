"use client";

import { ArrowLeft, Building2, CheckCircle2, GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CvViewer } from "@/components/shared/cv-viewer";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CandidateActions } from "@/components/workspace/candidate-actions";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import {
  AVAILABILITY_LABELS,
  formatNaira,
  formatYears,
  JOB_TYPE_LABELS,
  LANGUAGE_LEVEL_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/onboarding";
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

const Section = function ({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b px-5 py-5.5 last:border-b-0 sm:px-6">
      <h3 className="mb-3.5 text-[15px] font-bold">{title}</h3>
      {children}
    </section>
  );
};

const bullets = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const OUT_OF_POOL: Partial<Record<UnlockedCvData["status"], string>> = {
  PAUSED: "The candidate has paused their profile, so they may not be looking right now.",
  HIRED: "The candidate has marked themselves as hired.",
  PENDING: "The candidate is updating their profile; it's back in review.",
};

export const UnlockedCv = function ({ publicRef }: { publicRef: string }) {
  const { data, error } = useGetData<APIResponse<UnlockedCvData>>({
    url: API_ENDPOINTS.client.unlockedCv(publicRef),
    silentErrors: true,
    retry: false,
  });
  const cv = data?.data;

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit rounded-lg">
      <Link href="/dashboard/unlocked">
        <ArrowLeft /> Unlocked CVs
      </Link>
    </Button>
  );

  if (error) {
    return (
      <div className="grid gap-4">
        {back}
        <div className="grid justify-items-center gap-3 rounded-2xl border bg-white px-6 py-14 text-center">
          <UnlockedCvArt className="size-28" />
          <p className="text-lg font-bold">This CV isn&apos;t available</p>
          <p className="text-muted-foreground max-w-sm text-sm">{error.message}</p>
          <Button asChild className="mt-2 rounded-xl">
            <Link href={`/dashboard/search/${publicRef}`}>Open the preview</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!cv) {
    return (
      <div className="grid gap-4">
        {back}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  const name = [cv.personal.first_name, cv.personal.last_name].filter(Boolean).join(" ");
  const place = [cv.personal.city, cv.personal.state].filter(Boolean).join(", ");
  const initials = `${cv.personal.first_name?.[0] ?? ""}${cv.personal.last_name?.[0] ?? ""}`.toUpperCase();

  return (
    <div className="grid gap-4">
      {back}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Stagger step={0.07} className="grid min-w-0 gap-5">
          <StaggerItem className="rounded-2xl border bg-white p-5 sm:p-6.5">
            <div className="flex items-start gap-4">
              {cv.personal.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary url sized by the upload, not a static asset
                <img src={cv.personal.photo_url} alt="" className="size-16 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="bg-primary grid size-16 shrink-0 place-items-center rounded-full text-lg font-bold text-white">
                  {initials}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{name}</h1>
                  {cv.status !== "LIVE" && <StatusBadge status={cv.status} />}
                </div>
                <p className="mt-0.5 font-semibold">{cv.headline ?? cv.target_roles[0]}</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {cv.target_roles.join(" · ")} · {cv.public_ref}
                </p>
              </div>
            </div>
            {OUT_OF_POOL[cv.status] && (
              <p className="bg-page text-ink-2 mt-4 rounded-xl border p-3 text-sm">{OUT_OF_POOL[cv.status]}</p>
            )}
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
              {[
                ["Experience", cv.experiences.length ? formatYears(cv.months_experience) : "New to work"],
                ["Location", `${place}${cv.preferences.open_to_relocate ? " · will relocate" : ""}`],
                [
                  "Expected salary",
                  cv.preferences.salary_min !== null && cv.preferences.salary_max !== null
                    ? `${formatNaira(cv.preferences.salary_min)}–${formatNaira(cv.preferences.salary_max)}/mo`
                    : "Not given",
                ],
                [
                  "Available",
                  cv.preferences.availability ? AVAILABILITY_LABELS[cv.preferences.availability] : "Not given",
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground text-xs font-semibold">{label}</dt>
                  <dd className="font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </StaggerItem>

          <StaggerItem className="overflow-hidden rounded-2xl border bg-white">
            {cv.summary && (
              <Section title="Summary">
                <p className="text-ink-2 text-sm whitespace-pre-line">{cv.summary}</p>
              </Section>
            )}
            <Section title="Experience">
              {cv.experiences.length === 0 ? (
                <p className="text-muted-foreground text-sm">No work experience yet.</p>
              ) : (
                <ol className="grid gap-4.5">
                  {cv.experiences.map((role, index) => (
                    <li key={index} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3.5">
                      <span className="bg-page text-muted-foreground grid size-10 place-items-center rounded-xl border">
                        <Building2 className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">{role.title}</p>
                        <p className="text-muted-foreground text-xs">
                          <b className="text-ink-2">{role.employer}</b>
                          {role.location ? ` · ${role.location}` : ""} · {monthLabel(role.started_at)} –{" "}
                          {role.is_current ? "present" : monthLabel(role.ended_at)}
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
            </Section>
            <Section title="Education & certifications">
              <ul className="grid gap-3 text-sm">
                {cv.educations.map((entry, index) => (
                  <li key={`e-${index}`} className="flex gap-3">
                    <GraduationCap className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                    <span>
                      <b>
                        {entry.qualification}
                        {entry.field_of_study ? ` ${entry.field_of_study}` : ""}
                      </b>
                      <span className="text-muted-foreground">
                        {" "}
                        · {entry.institution}
                        {entry.end_year ? ` · ${entry.end_year}` : ""}
                        {entry.grade ? ` · ${entry.grade}` : ""}
                      </span>
                    </span>
                  </li>
                ))}
                {cv.certifications.map((entry, index) => (
                  <li key={`c-${index}`} className="flex gap-3">
                    <CheckCircle2 className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                    <span>
                      <b>{entry.name}</b>
                      <span className="text-muted-foreground">
                        {entry.issuer ? ` · ${entry.issuer}` : ""}
                        {entry.year ? ` · ${entry.year}` : ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Skills, languages & preferences">
              <div className="mb-4 flex flex-wrap gap-1.5">
                {cv.skills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-page text-ink-2 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <dl className="grid gap-2 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
                <dt className="text-muted-foreground">Languages</dt>
                <dd>
                  {cv.languages.map((entry) => `${entry.name} (${LANGUAGE_LEVEL_LABELS[entry.level]})`).join(", ") ||
                    "–"}
                </dd>
                <dt className="text-muted-foreground">Job types</dt>
                <dd>{cv.preferences.job_types.map((value) => JOB_TYPE_LABELS[value]).join(", ") || "–"}</dd>
                <dt className="text-muted-foreground">Work modes</dt>
                <dd>{cv.preferences.work_modes.map((value) => WORK_MODE_LABELS[value]).join(", ") || "–"}</dd>
              </dl>
            </Section>
          </StaggerItem>

          {cv.cv && (
            <StaggerItem className="rounded-2xl border bg-white p-3 sm:p-4">
              <CvViewer
                fileUrl={API_ENDPOINTS.client.unlockedCvFile(publicRef)}
                htmlUrl={API_ENDPOINTS.client.unlockedCvHtml(publicRef)}
                cv={cv.cv}
              />
            </StaggerItem>
          )}
        </Stagger>

        <aside className="grid gap-4 lg:sticky lg:top-6">
          <CandidateActions
            publicRef={cv.public_ref}
            firstName={cv.personal.first_name ?? "the candidate"}
            status={cv.status}
            workspace={cv.workspace}
            roleHint={cv.target_roles[0] ?? null}
          />
          <div className="overflow-hidden rounded-2xl border bg-white">
            <div className="from-brand-700 to-brand-900 bg-gradient-to-br p-5 text-white">
              <p className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="size-4.5" /> Unlocked {formatDate(cv.unlocked_at)}
              </p>
              <p className="mt-1.5 text-[13.5px] text-teal-100/80">
                {cv.unlocked_by ? `By ${cv.unlocked_by}. ` : ""}The candidate has been told your company unlocked their
                CV.
              </p>
            </div>
            <ul className="p-2">
              {cv.personal.phone_no && (
                <li>
                  <a
                    href={`tel:${cv.personal.phone_no}`}
                    className="hover:bg-page flex items-center gap-3 rounded-xl p-3"
                  >
                    <span className="bg-brand-50 text-primary grid size-9 shrink-0 place-items-center rounded-lg">
                      <Phone className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold tabular-nums">{cv.personal.phone_no}</span>
                      <span className="text-muted-foreground text-xs">Call</span>
                    </span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${cv.personal.email}`}
                  className="hover:bg-page flex items-center gap-3 rounded-xl p-3"
                >
                  <span className="bg-brand-50 text-primary grid size-9 shrink-0 place-items-center rounded-lg">
                    <Mail className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{cv.personal.email}</span>
                    <span className="text-muted-foreground text-xs">Email</span>
                  </span>
                </a>
              </li>
              {place && (
                <li className="flex items-center gap-3 p-3">
                  <span className="bg-page text-muted-foreground grid size-9 shrink-0 place-items-center rounded-lg">
                    <MapPin className="size-4" />
                  </span>
                  <span className="text-sm font-semibold">{place}</span>
                </li>
              )}
            </ul>
          </div>
          <p className="text-muted-foreground px-1 text-xs">
            This CV stays available to your company to view and download, even after your plan ends.
          </p>
        </aside>
      </div>
    </div>
  );
};
