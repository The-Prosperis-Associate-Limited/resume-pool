"use client";

import { Briefcase, CheckCircle2, Clock, MapPin, MessageSquare, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ring } from "@/components/charts/ring";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ShortlistPicker } from "@/components/workspace/shortlist-picker";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { formatDate } from "@/lib/billing";
import { AVAILABILITY_LABELS, formatNaira, formatYears } from "@/lib/onboarding";
import { listedAgo } from "@/lib/pool";
import { cn } from "@/lib/utils";
import type { PoolCandidate } from "@/types/pool";
import { UnlockButton } from "./unlock-button";

const SKILL_LIMIT = 3;

export const titleOf = (candidate: Pick<PoolCandidate, "headline" | "target_roles">) =>
  candidate.headline ?? candidate.target_roles[0] ?? "Candidate";

export const MatchRing = function ({ value, size = 46 }: { value: number; size?: number }) {
  return (
    <Ring
      value={value}
      size={size}
      stroke={size > 50 ? 7 : 4}
      color={value > 90 ? "var(--primary)" : "var(--brand-500)"}
      label={`${value}% match`}
    >
      <span className="text-center leading-none">
        <b className={size > 50 ? "text-[15px]" : "text-xs"}>{value}%</b>
        {size > 50 && <span className="text-muted-foreground block text-[10px] font-semibold">match</span>}
      </span>
    </Ring>
  );
};

export const unlockedLine = (identity: NonNullable<PoolCandidate["identity"]>) =>
  `Unlocked ${formatDate(identity.unlocked_at, false)}${identity.unlocked_by_you ? " by you" : identity.unlocked_by ? ` by ${identity.unlocked_by.split(/\s+/)[0]}` : ""}`;

interface Props {
  candidate: PoolCandidate;
  href: string;
  selected?: boolean;
  onSelect?: () => void;
  onUnlocked?: (left: number) => void;
  footer?: React.ReactNode;
}

const ignore = () => undefined;

export const PoolResultCard = function ({ candidate, href, selected, onSelect, onUnlocked = ignore, footer }: Props) {
  const router = useRouter();
  const role = useViewerRole();
  const place = [candidate.location.city, candidate.location.state].filter(Boolean).join(", ");
  const extra = candidate.skills.length - SKILL_LIMIT;
  const title = titleOf(candidate);
  const identity = candidate.unlocked ? candidate.identity : null;

  return (
    <article
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a,button,[role=dialog]")) return;
        if (onSelect) onSelect();
        else router.push(href);
      }}
      className={cn(
        "ease-smooth hover:shadow-card hover:border-faint/40 relative cursor-pointer rounded-[18px] border bg-white px-4.5 py-4 shadow-xs transition-[box-shadow,border-color] duration-300",
        candidate.unlocked && "from-brand-50/70 bg-linear-90 to-white to-40%",
        selected &&
          "border-brand-600 hover:border-brand-600 shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand-600)_12%,transparent)]",
      )}
    >
      <div className="flex items-start gap-3">
        {identity?.name ? (
          <InitialsAvatar name={identity.name} src={identity.photo_url} size="md" />
        ) : (
          <AnonAvatar className="size-9.5 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={href}
              onClick={(event) => {
                if (!onSelect) return;
                event.preventDefault();
                onSelect();
              }}
              className="hover:text-primary line-clamp-1 font-bold transition-colors"
            >
              {title}
            </Link>
            {candidate.unlocked ? (
              <span className="bg-success-50 text-success inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-[11.5px] font-bold">
                <CheckCircle2 className="size-3.5" /> Unlocked
              </span>
            ) : candidate.hired ? (
              <StatusBadge status="HIRED" />
            ) : (
              candidate.is_new && (
                <span className="bg-highlight-50 text-warn inline-flex h-5.5 items-center rounded-full px-2 text-[11.5px] font-bold">
                  New
                </span>
              )
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {identity
              ? `${identity.name ?? candidate.public_ref} · ${unlockedLine(identity)}`
              : `${candidate.public_ref} · ${listedAgo(candidate.listed_at)}`}
          </p>
        </div>
        {candidate.match !== null && <MatchRing value={candidate.match} />}
      </div>

      <ul className="text-muted-foreground [&_svg]:text-subtle mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] font-medium [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_svg]:size-3.5">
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

      {candidate.summary && <p className="text-ink-2 mt-2.5 line-clamp-2 text-[13px]">{candidate.summary}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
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
        <div className="flex items-center gap-1.5">
          {candidate.unlocked ? (
            <>
              <UnlockButton publicRef={candidate.public_ref} title={title} unlocked onUnlocked={onUnlocked} size="sm" />
              <Button asChild size="sm" variant="soft">
                <Link href={`/dashboard/unlocked/${candidate.public_ref}#contact`}>
                  <MessageSquare /> Message
                </Link>
              </Button>
            </>
          ) : (
            <>
              {role === "CLIENT" && <ShortlistPicker publicRef={candidate.public_ref} variant="ghost" size="sm" />}
              <UnlockButton
                publicRef={candidate.public_ref}
                title={title}
                unlocked={false}
                onUnlocked={onUnlocked}
                size="sm"
                hired={candidate.hired}
              />
            </>
          )}
        </div>
      </div>
      {footer && <div className="border-line-2 -mx-4.5 mt-3.5 -mb-4 border-t px-4.5 py-2.5">{footer}</div>}
    </article>
  );
};
