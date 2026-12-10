"use client";

import { Clock, Eye, Lock, MapPin, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { AVAILABILITY_LABELS, formatNaira, formatYears } from "@/lib/onboarding";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CandidateProfileStatus } from "@/types/auth";
import type { CandidatePreview } from "@/types/candidate";

interface Props {
  preview: CandidatePreview;
  status?: CandidateProfileStatus;
  showHiddenList?: boolean;
  tilted?: boolean;
}

const SKILL_LIMIT = 4;

const HIDDEN = ["Your name & photo", "Phone & email", "Employer names", "CV file"];

export const CandidatePreviewCard = function ({ preview, status, showHiddenList = true, tilted }: Props) {
  const location = [preview.location.city, preview.location.state].filter(Boolean).join(", ");
  const extra = preview.skills.length - SKILL_LIMIT;
  const meta = [preview.public_ref, preview.roles.length ? formatYears(preview.months_experience) : null, location]
    .filter(Boolean)
    .join(" · ");

  return (
    <motion.div
      layout
      transition={SPRING}
      className={cn(
        "text-foreground rounded-[18px] border bg-white p-4 shadow-xs",
        tilted &&
          "ease-smooth rotate-[1.2deg] border-transparent shadow-[0_24px_50px_-20px_rgb(0_0_0/0.55)] transition-transform duration-500 hover:-translate-y-0.75 hover:rotate-0",
      )}
    >
      <div className="flex items-start gap-3">
        <AnonAvatar className="size-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold">
            {preview.headline || preview.target_roles[0] || <span className="text-faint">Your headline</span>}
          </p>
          <p className="text-muted-foreground truncate text-xs">{meta || "Experience and location appear here"}</p>
        </div>
        {status && <StatusBadge status={status} />}
      </div>

      <p className="text-ink-2 mt-3 truncate text-[13px]">
        {[preview.certifications[0]?.name, preview.qualifications[0]?.qualification].filter(Boolean).join(" · ") || (
          <span className="text-faint">Qualifications appear here</span>
        )}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {preview.skills.length ? (
          preview.skills.slice(0, SKILL_LIMIT).map((skill) => (
            <span key={skill} className="bg-line-2 text-ink-2 rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">
              {skill}
            </span>
          ))
        ) : (
          <span className="bg-line-2 text-faint rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">Your skills</span>
        )}
        {extra > 0 && (
          <span className="bg-line-2 text-muted-foreground rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">
            +{extra}
          </span>
        )}
      </div>

      <div aria-hidden className="mt-3.5 grid gap-1.75">
        <i className="preview-redacted block h-2.75 w-[90%] rounded-[5px]" />
        <i className="preview-redacted block h-2.75 w-[72%] rounded-[5px]" />
      </div>

      <ul className="text-ink-2 [&_svg]:text-faint mt-3.5 grid gap-1.5 text-[12.5px] [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-3.5 [&_svg]:shrink-0">
        <li>
          <Wallet />
          {preview.salary
            ? `${formatNaira(preview.salary.min)} – ${formatNaira(preview.salary.max)} a month`
            : "Expected salary"}
        </li>
        <li>
          <Clock />
          {preview.availability
            ? `Available ${AVAILABILITY_LABELS[preview.availability].toLowerCase()}`
            : "Availability"}
        </li>
        <li>
          <MapPin />
          {preview.location.open_to_relocate ? "Open to relocating" : location || "Location"}
        </li>
      </ul>

      <div className="mt-3.5 flex justify-end">
        <span className="bg-brand-50 text-brand-700 inline-flex h-5.5 items-center gap-1 rounded-full px-2.25 text-[11.5px] font-semibold">
          <Lock className="size-3" /> Anonymised
        </span>
      </div>

      {showHiddenList && (
        <div className="bg-page text-muted-foreground mt-4 grid gap-1.5 rounded-xl p-3 text-[12.5px] [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_svg]:size-3.5">
          <b className="text-ink-2">Hidden until unlocked</b>
          {HIDDEN.map((item) => (
            <span key={item}>
              <Lock /> {item}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
};

interface PanelProps {
  preview: CandidatePreview;
  status?: CandidateProfileStatus;
  className?: string;
}

export const CandidatePreviewPanel = function ({ preview, status, className }: PanelProps) {
  return (
    <div className={cn("auth-art relative overflow-hidden rounded-[22px] p-5 text-white", className)}>
      <div className="relative">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <p className="text-art-muted flex items-center gap-1.5 text-xs font-semibold">
            <Eye className="size-3.5" /> How employers see you
          </p>
          {status && <StatusBadge status={status} />}
        </div>
        <CandidatePreviewCard preview={preview} showHiddenList={false} tilted />
        <div className="mt-5 grid gap-2 rounded-2xl border border-white/12 bg-white/7 p-3.5 text-[12.5px] backdrop-blur-sm">
          <b className="text-[13px]">Hidden until a company unlocks you</b>
          {HIDDEN.map((item) => (
            <span key={item} className="text-art-muted flex items-center gap-2">
              <Lock className="text-brand-300 size-3.5 shrink-0" /> {item}
            </span>
          ))}
        </div>
        <p className="text-art-muted mt-3.5 text-xs">Updates each time you save a step.</p>
      </div>
    </div>
  );
};

export const PreviewLabel = function () {
  return (
    <p className="text-muted-foreground mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] uppercase">
      <Eye className="size-3.5" /> How employers see you
    </p>
  );
};
