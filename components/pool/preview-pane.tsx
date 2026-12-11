"use client";

import { FileText, Lock, Mail, Phone, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ShortlistPicker } from "@/components/workspace/shortlist-picker";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { fadeUp } from "@/lib/motion";
import { AVAILABILITY_LABELS, formatYears } from "@/lib/onboarding";
import { formatDuration } from "@/lib/pool";
import type { PoolCandidate } from "@/types/pool";
import { MatchRing, titleOf, unlockedLine } from "./pool-result-card";
import { UnlockButton } from "./unlock-button";

// Placeholder shapes only: the real details never reach the browser before an unlock.
const LOCKED = [
  { icon: UserRound, label: "Name" },
  { icon: Phone, label: "Phone" },
  { icon: Mail, label: "Email" },
  { icon: FileText, label: "Full CV" },
];

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-subtle text-[11px] font-bold tracking-[0.08em] uppercase">{children}</p>
);

interface Props {
  candidate: PoolCandidate;
  href: string;
  onUnlocked: (left: number) => void;
}

const Body = function ({ candidate, href, onUnlocked }: Props) {
  const role = useViewerRole();
  const title = titleOf(candidate);
  const identity = candidate.unlocked ? candidate.identity : null;
  const years = candidate.roles.length ? `${formatYears(candidate.months_experience)} experience` : "New to work";

  if (identity) {
    return (
      <>
        <div className="from-brand-50 rounded-t-[18px] bg-linear-to-b to-white p-5">
          <div className="flex items-center gap-3">
            <InitialsAvatar name={identity.name ?? title} src={identity.photo_url} size="lg" />
            <div className="min-w-0">
              <b className="block truncate text-[17px]">{identity.name}</b>
              <p className="text-muted-foreground text-sm">
                {title} · {years}
              </p>
            </div>
          </div>
          <p className="text-success mt-3 text-xs font-semibold">{unlockedLine(identity)}</p>
        </div>
        <div className="p-5 pt-2">
          {candidate.summary && <p className="text-ink-2 text-sm">{candidate.summary}</p>}
          <Button asChild className="mt-4 w-full">
            <Link href={`/dashboard/unlocked/${candidate.public_ref}`}>Open full CV</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="from-brand-50 rounded-t-[18px] bg-linear-to-b to-white p-5">
        <div className="flex items-center gap-3">
          <AnonAvatar className="size-14 shrink-0" />
          <div className="min-w-0 flex-1">
            <Link href={href} className="hover:text-primary line-clamp-2 text-[17px] leading-snug font-bold">
              {title}
            </Link>
            <p className="text-muted-foreground text-sm">
              {candidate.public_ref} · {years}
            </p>
          </div>
          {candidate.match !== null && <MatchRing value={candidate.match} />}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="bg-brand-50 text-brand-700 inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-[11.5px] font-bold">
            <Lock className="size-3" /> Anonymised preview
          </span>
          {candidate.hired && <StatusBadge status="HIRED" />}
          {candidate.availability && (
            <span className="text-ink-2 inline-flex h-5.5 items-center rounded-full border bg-white px-2 text-[11.5px] font-semibold">
              {AVAILABILITY_LABELS[candidate.availability]}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4.5 p-5">
        {candidate.summary && (
          <div>
            <Eyebrow>Summary</Eyebrow>
            <p className="text-ink-2 mt-2 text-sm">{candidate.summary}</p>
          </div>
        )}
        {!!candidate.skills.length && (
          <div>
            <Eyebrow>Skills</Eyebrow>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {candidate.skills.map((skill) => (
                <span key={skill} className="bg-line-2 text-ink-2 rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
        {!!candidate.roles.length && (
          <div>
            <Eyebrow>Experience</Eyebrow>
            <ol className="before:bg-border relative mt-3 grid gap-3.5 pl-5 before:absolute before:top-1.5 before:bottom-1.5 before:left-[5px] before:w-0.5">
              {candidate.roles.map((entry, index) => (
                <li
                  key={index}
                  className="before:border-primary relative before:absolute before:top-1 before:-left-[19px] before:size-2.5 before:rounded-full before:border-2 before:bg-white"
                >
                  <b className="text-sm">{entry.title}</b>
                  <p className="text-muted-foreground text-xs">
                    Employer hidden · {formatDuration(entry.months)}
                    {entry.is_current && " · current"}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}
        {(!!candidate.certifications.length || !!candidate.qualifications.length) && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Eyebrow>Certification</Eyebrow>
              <p className="mt-1 text-sm font-semibold">
                {candidate.certifications.map((entry) => entry.name).join(", ") || "–"}
              </p>
            </div>
            <div>
              <Eyebrow>Education</Eyebrow>
              <p className="mt-1 text-sm font-semibold">
                {candidate.qualifications
                  .map((entry) => [entry.qualification, entry.field_of_study].filter(Boolean).join(" "))
                  .join(", ") || "–"}
              </p>
            </div>
          </div>
        )}
        <div>
          <Eyebrow>Unlock to see</Eyebrow>
          <ul className="mt-2 grid gap-1.5">
            {LOCKED.map(({ icon: Icon, label }) => (
              <li key={label} className="bg-page flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[13px]">
                <Icon className="text-subtle size-4" />
                <span className="w-15 font-semibold">{label}</span>
                <span aria-hidden className="preview-redacted h-2.5 flex-1 rounded-[5px]" />
                <span className="sr-only">hidden until unlocked</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sticky bottom-0 flex gap-2 border-t bg-white/95 p-4 backdrop-blur-sm">
        {role === "CLIENT" && <ShortlistPicker publicRef={candidate.public_ref} variant="outline" size="icon" />}
        <UnlockButton
          publicRef={candidate.public_ref}
          title={title}
          unlocked={false}
          onUnlocked={onUnlocked}
          showLeft
          className="flex-1"
          hired={candidate.hired}
        />
      </div>
    </>
  );
};

export const PreviewPane = function (props: Props) {
  return (
    <aside className="sticky top-24 max-h-[calc(100dvh-7.5rem)] scrollbar-none overflow-y-auto rounded-[18px] border bg-white shadow-sm">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${props.candidate.public_ref}-${props.candidate.unlocked}`}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          exit="exit"
        >
          <Body {...props} />
        </motion.div>
      </AnimatePresence>
    </aside>
  );
};
