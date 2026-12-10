"use client";

import { ArrowLeft, Building2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PoolSearchArt } from "@/components/illustrations/empty-art";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import {
  AVAILABILITY_LABELS,
  formatNaira,
  formatYears,
  JOB_TYPE_LABELS,
  LANGUAGE_LEVEL_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/onboarding";
import { formatDuration } from "@/lib/pool";
import type { CandidatePreview } from "@/types/candidate";
import type { APIResponse } from "@/types/response";
import { UnlockCard } from "./unlock-card";

const Section = function ({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-line-2 border-b px-5 py-5.5 last:border-b-0 sm:px-6.5">
      <h3 className="text-faint mb-3.5 text-xs font-bold tracking-[0.08em] uppercase">{title}</h3>
      {children}
    </section>
  );
};

const bullets = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

export const PoolPreview = function ({ publicRef, basePath }: { publicRef: string; basePath: string }) {
  const params = useSearchParams();
  const back = params.toString() ? `${basePath}?${params}` : basePath;
  const { data, error } = useGetData<APIResponse<CandidatePreview>>({
    url: API_ENDPOINTS.pool.candidate(publicRef),
    silentErrors: true,
    retry: false,
  });
  const preview = data?.data;

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
      <Link href={back}>
        <ArrowLeft /> Back to results
      </Link>
    </Button>
  );

  if (error) {
    return (
      <div className="grid gap-4">
        {backLink}
        <div className="grid justify-items-center gap-3 rounded-[18px] border border-dashed border-slate-300/80 bg-white px-6 py-14 text-center">
          <PoolSearchArt className="size-28" />
          <p className="text-lg font-bold">This profile isn&apos;t in the pool</p>
          <p className="text-muted-foreground max-w-sm text-sm">
            The candidate may have paused their profile, been hired, or be updating it for review.
          </p>
          <Button asChild className="mt-2">
            <Link href={basePath}>Browse the pool</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="grid gap-4">
        {backLink}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-96 rounded-[22px]" />
          <Skeleton className="h-80 rounded-[22px]" />
        </div>
      </div>
    );
  }

  const place = [preview.location.city, preview.location.state].filter(Boolean).join(", ");
  const facts = [
    ["Experience", preview.roles.length ? formatYears(preview.months_experience) : "New to work"],
    ["Location", `${place}${preview.location.open_to_relocate ? " · will relocate" : ""}`],
    [
      "Expected salary",
      preview.salary ? `${formatNaira(preview.salary.min)}–${formatNaira(preview.salary.max)}/mo` : "Not given",
    ],
    ["Available", preview.availability ? AVAILABILITY_LABELS[preview.availability] : "Not given"],
  ];

  return (
    <div className="grid gap-4">
      {backLink}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Stagger step={0.07} className="grid min-w-0 gap-5">
          <StaggerItem className="overflow-hidden rounded-[22px] border bg-white shadow-sm">
            <div className="from-brand-50 relative flex items-start gap-4 overflow-hidden bg-linear-to-br to-white to-55% p-5 sm:p-6.5">
              <span
                aria-hidden
                className="absolute -top-15 -right-15 size-55 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--brand-500)_16%,transparent),transparent_70%)]"
              />
              <AnonAvatar className="size-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-[-0.035em] sm:text-[26px]">
                    {preview.headline ?? preview.target_roles[0]}
                  </h1>
                  <span className="text-brand-700 inline-flex h-5.5 items-center gap-1 rounded-full bg-white px-2.25 text-[11.5px] font-bold shadow-xs">
                    <ShieldCheck className="size-3.5" /> Reviewed by Prosperis
                  </span>
                </div>
                <p className="text-muted-foreground mt-1.5 text-sm">
                  {preview.target_roles.join(" · ")} · {preview.public_ref}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {preview.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-ink-2 rounded-full border bg-white px-2.75 py-1 text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <dl className="border-line-2 grid grid-cols-2 gap-2.5 border-t p-4 sm:grid-cols-4 sm:px-6.5">
              {facts.map(([label, value]) => (
                <div key={label} className="rounded-[14px] border bg-white px-3.5 py-3">
                  <dt className="text-muted-foreground text-[11.5px] font-semibold">{label}</dt>
                  <dd className="mt-0.5 text-sm font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </StaggerItem>

          <StaggerItem className="overflow-hidden rounded-[22px] border bg-white shadow-sm">
            {preview.summary && (
              <Section title="Summary">
                <p className="text-ink-2 text-sm whitespace-pre-line">{preview.summary}</p>
              </Section>
            )}
            <Section title="Experience">
              {preview.roles.length === 0 ? (
                <p className="text-muted-foreground text-sm">No work experience yet.</p>
              ) : (
                <ol className="grid gap-4.5">
                  {preview.roles.map((role, index) => (
                    <li key={index} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3.5">
                      <span className="text-primary grid size-10 place-items-center rounded-[11px] border bg-white shadow-xs">
                        <Building2 className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">{role.title}</p>
                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                          <span
                            aria-hidden
                            className="inline-block h-2.75 w-24 rounded-[5px] bg-[repeating-linear-gradient(90deg,var(--border)_0_6px,var(--line-2)_6px_10px)]"
                          />
                          <span className="sr-only">Employer hidden until unlocked</span>· {formatDuration(role.months)}
                          {role.is_current && " · current"}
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
              <ul className="grid gap-2 text-sm">
                {preview.qualifications.map((entry, index) => (
                  <li key={`q-${index}`}>
                    <b>{entry.qualification}</b>
                    {entry.field_of_study ? ` ${entry.field_of_study}` : ""}
                  </li>
                ))}
                {preview.certifications.map((entry, index) => (
                  <li key={`c-${index}`}>
                    <b>{entry.name}</b>
                    {entry.issuer ? <span className="text-muted-foreground"> · {entry.issuer}</span> : null}
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Languages & work preferences">
              <dl className="grid gap-2 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
                <dt className="text-muted-foreground">Languages</dt>
                <dd>
                  {preview.languages
                    .map((entry) => `${entry.name} (${LANGUAGE_LEVEL_LABELS[entry.level]})`)
                    .join(", ") || "–"}
                </dd>
                <dt className="text-muted-foreground">Job types</dt>
                <dd>{preview.job_types.map((value) => JOB_TYPE_LABELS[value]).join(", ") || "–"}</dd>
                <dt className="text-muted-foreground">Work modes</dt>
                <dd>{preview.work_modes.map((value) => WORK_MODE_LABELS[value]).join(", ") || "–"}</dd>
              </dl>
            </Section>
          </StaggerItem>
        </Stagger>

        <UnlockCard
          publicRef={preview.public_ref}
          headline={preview.headline ?? preview.target_roles[0]}
          unlocked={!!preview.unlocked}
        />
      </div>
    </div>
  );
};
