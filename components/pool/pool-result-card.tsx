"use client";

import { Briefcase, CheckCircle2, Clock, Eye, FileText, LockOpen, MapPin, Wallet } from "lucide-react";
import Link from "next/link";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { Button } from "@/components/ui/button";
import { AVAILABILITY_LABELS, formatNaira, formatYears } from "@/lib/onboarding";
import { listedAgo } from "@/lib/pool";
import { cn } from "@/lib/utils";
import type { PoolCandidate } from "@/types/pool";

const SKILL_LIMIT = 3;

const Badge = function ({ children, tone = "brand" }: { children: React.ReactNode; tone?: "brand" | "new" }) {
  return (
    <span
      className={cn(
        "inline-flex h-5.5 shrink-0 items-center gap-1 rounded-full px-2.25 text-[11.5px] font-bold tabular-nums",
        tone === "brand" ? "bg-brand-50 text-brand-700" : "bg-highlight-50 text-warn",
      )}
    >
      {children}
    </span>
  );
};

export const PoolResultCard = function ({ candidate, href }: { candidate: PoolCandidate; href: string }) {
  const place = [candidate.location.city, candidate.location.state].filter(Boolean).join(", ");
  const extra = candidate.skills.length - SKILL_LIMIT;

  return (
    <article
      className={cn(
        "group/card ease-smooth hover:shadow-card flex h-full flex-col gap-3.5 rounded-[18px] border bg-white p-4.5 shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-slate-300/70",
        candidate.unlocked && "border-brand-200 from-brand-50/60 bg-linear-to-b to-white to-40%",
      )}
    >
      <div className="flex items-start gap-3">
        <AnonAvatar className="size-11 shrink-0" />
        <div className="min-w-0 flex-1">
          <Link href={href} className="hover:text-primary line-clamp-2 leading-snug font-bold transition-colors">
            {candidate.headline ?? candidate.target_roles[0]}
          </Link>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {candidate.public_ref} · {listedAgo(candidate.listed_at)}
          </p>
        </div>
        {candidate.unlocked ? (
          <Badge>
            <CheckCircle2 className="size-3.5" /> Unlocked
          </Badge>
        ) : candidate.match !== null ? (
          <Badge>{candidate.match}% match</Badge>
        ) : (
          candidate.is_new && <Badge tone="new">New</Badge>
        )}
      </div>

      <ul className="text-ink-2 [&_svg]:text-faint flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12.5px] font-medium [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_svg]:size-3.5">
        <li>
          <Briefcase /> {candidate.roles.length ? formatYears(candidate.months_experience) : "New to work"}
        </li>
        <li>
          <MapPin /> {place}
          {candidate.location.open_to_relocate && " · will relocate"}
        </li>
        {candidate.salary && (
          <li>
            <Wallet /> {formatNaira(candidate.salary.min)}–{formatNaira(candidate.salary.max)}
          </li>
        )}
        {candidate.availability && (
          <li>
            <Clock /> {AVAILABILITY_LABELS[candidate.availability]}
          </li>
        )}
      </ul>

      {candidate.summary && <p className="text-muted-foreground line-clamp-2 text-[13px]">{candidate.summary}</p>}

      <div className="flex flex-wrap gap-1.5">
        {candidate.skills.slice(0, SKILL_LIMIT).map((skill) => (
          <span key={skill} className="bg-line-2 text-ink-2 rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">
            {skill}
          </span>
        ))}
        {extra > 0 && (
          <span className="bg-line-2 text-muted-foreground rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">
            +{extra}
          </span>
        )}
      </div>

      <div className="border-line-2 mt-auto flex items-center gap-2 border-t pt-3.5">
        <Button asChild variant="outline" size="sm">
          <Link href={href}>
            <Eye /> Preview
          </Link>
        </Button>
        {candidate.unlocked ? (
          <Button asChild size="sm" variant="soft">
            <Link href={`/dashboard/unlocked/${candidate.public_ref}`}>
              <FileText /> Open CV
            </Link>
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href={`${href}#unlock`}>
              <LockOpen /> Unlock CV
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
};
