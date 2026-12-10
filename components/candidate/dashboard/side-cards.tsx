"use client";

import {
  Bell,
  Check,
  CreditCard,
  EyeOff,
  LockOpen,
  MessagesSquare,
  PartyPopper,
  Pencil,
  Plus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Ring } from "@/components/charts/ring";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { CountUp } from "@/components/motion/count-up";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate } from "@/lib/billing";
import { relativeTime, STRENGTH_STEP } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { ONBOARDING_STEPS } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import type { CandidateDashboard, NotificationsPage } from "@/types/dashboard";
import { UnlockCard } from "./unlock-row";

const fromProfile = (path: string) => `${path}?from=profile`;

const Head = function ({ title, sub, aside }: { title: string; sub?: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-[15px] font-bold">{title}</h3>
        {sub && <p className="text-muted-foreground mt-0.5 text-[12.5px]">{sub}</p>}
      </div>
      {aside}
    </div>
  );
};

export const WhoUnlocked = function ({ dashboard }: { dashboard: CandidateDashboard }) {
  const { recent_unlocks: unlocks, stats } = dashboard;

  return (
    <Card className="gap-0 p-5">
      <Head
        title="Who unlocked your CV"
        sub="These companies can now see your name, phone and email"
        aside={
          stats.unlocks.total > 0 && (
            <Button asChild variant="ghost" size="xs" className="text-primary shrink-0">
              <Link href="/candidate/unlocks">View all {stats.unlocks.total}</Link>
            </Button>
          )
        }
      />
      {unlocks.length === 0 ? (
        <div className="grid place-items-center gap-2 py-6 text-center">
          <UnlockedCvArt className="h-20 w-28" />
          <p className="text-sm font-semibold">No unlocks yet</p>
          <p className="text-muted-foreground max-w-xs text-xs">
            When a company unlocks your CV you&apos;ll see its name here and get an email, so you know who to expect a
            call from.
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-2.5">
          {unlocks.map((unlock) => (
            <UnlockCard key={`${unlock.company.name}-${unlock.unlocked_at}`} unlock={unlock} />
          ))}
        </ul>
      )}
    </Card>
  );
};

export const ProfileStrength = function ({ strength }: { strength: CandidateDashboard["strength"] }) {
  const left = strength.items.filter((item) => !item.done).sort((a, b) => b.gain - a.gain);

  return (
    <Card className="gap-0 p-5">
      <div className="flex items-center gap-4">
        <Ring value={strength.percent} size={78} stroke={8} label={`Profile strength ${strength.percent}%`}>
          <b className="text-[19px] tracking-[-0.03em]">
            <CountUp value={strength.percent} suffix="%" />
          </b>
        </Ring>
        <div>
          <h3 className="text-[15px] font-bold">Profile strength</h3>
          <p className="text-muted-foreground mt-1 text-[13px]">
            {left.length === 0
              ? "Everything employers look for is there."
              : `${left.length} quick win${left.length === 1 ? "" : "s"} left to reach 100%.`}
          </p>
        </div>
      </div>
      <ul className="mt-3 grid">
        {[...strength.items.filter((item) => item.done), ...left].map((item) => (
          <li key={item.key} className="border-line-2 border-t first:border-t-0">
            {item.done ? (
              <span className="text-muted-foreground flex items-center gap-2.5 py-2 text-[13px]">
                <span className="bg-primary grid size-5 shrink-0 place-items-center rounded-full text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item.label}
              </span>
            ) : (
              <Link
                href={fromProfile(STRENGTH_STEP[item.key] ?? ONBOARDING_STEPS[0].path)}
                className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-2 text-[13px] transition-colors"
              >
                <span className="border-border grid size-5 shrink-0 place-items-center rounded-full border-2" />
                <span className="flex-1 font-semibold">{item.label}</span>
                <span className="bg-brand-50 text-brand-700 rounded-full px-2 py-0.5 text-[11px] font-bold">
                  +{item.gain}%
                </span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
};

const FEED_ICONS: Record<string, { icon: LucideIcon; tone: string }> = {
  UNLOCK: { icon: LockOpen, tone: "bg-brand-50 text-primary" },
  MESSAGE: { icon: MessagesSquare, tone: "bg-info-50 text-info" },
  HIRE: { icon: PartyPopper, tone: "bg-highlight-50 text-warn" },
  PROFILE: { icon: UserRound, tone: "bg-line-2 text-ink-2" },
  BILLING: { icon: CreditCard, tone: "bg-line-2 text-ink-2" },
};

const FEED_SIZE = 4;

export const RecentActivity = function () {
  const { data, error } = useGetData<NotificationsPage>({ url: API_ENDPOINTS.notifications.list(1) });
  const items = data?.data.slice(0, FEED_SIZE) ?? [];

  return (
    <Card className="gap-0 p-5">
      <Head
        title="Recent activity"
        aside={
          <Button asChild variant="ghost" size="xs" className="text-primary shrink-0">
            <Link href="/candidate/notifications">All</Link>
          </Button>
        }
      />
      {!data && !error ? (
        <div className="mt-4 grid gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10 rounded-xl" />
          ))}
        </div>
      ) : items.length ? (
        <ol className="before:bg-line-2 relative mt-3 grid gap-3.5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px">
          {items.map((item) => {
            const { icon: Icon, tone } = FEED_ICONS[item.type] ?? { icon: Bell, tone: "bg-line-2 text-ink-2" };
            return (
              <li key={item.id} className="relative flex gap-3">
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] ring-4 ring-white", tone)}>
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[13px] leading-snug">
                    <b className="font-semibold">{item.title ?? "Update"}</b>
                  </p>
                  <p className="text-muted-foreground line-clamp-2 text-xs">{item.message}</p>
                  <p className="text-subtle mt-0.5 text-[11px]">{relativeTime(item.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-muted-foreground mt-3 text-[13px]">
          Unlocks, shortlists and messages show up here as they happen.
        </p>
      )}
    </Card>
  );
};

export const HiddenFrom = function ({ companies }: { companies: string[] }) {
  return (
    <Card className="gap-0 p-5">
      <Head
        title="Hidden from"
        sub={
          companies.length
            ? "These companies never see you in search."
            : "Add your current employer, or anyone who shouldn't find you. No review needed."
        }
        aside={
          <Button asChild variant="soft" size="xs" className="shrink-0">
            <Link href={fromProfile("/candidate/onboarding/privacy")}>
              {companies.length ? <Pencil /> : <Plus />} {companies.length ? "Edit" : "Add"}
            </Link>
          </Button>
        }
      />
      {companies.length > 0 && (
        <ul className="mt-3 grid">
          {companies.map((name) => (
            <li
              key={name}
              className="border-line-2 flex items-center gap-2.5 border-t py-2.5 text-[13px] font-semibold first:border-t-0"
            >
              <EyeOff className="text-muted-foreground size-4 shrink-0" />
              <span className="truncate">{name}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

export const EditProfile = function () {
  return (
    <Card className="gap-0 p-5">
      <Head
        title="Edit your profile"
        sub="Changing your CV, headline, experience or education sends your profile back for a quick review. Salary, availability and preferences don't."
      />
      <div className="mt-3.5 flex flex-wrap gap-2">
        {ONBOARDING_STEPS.map((entry) => (
          <Button key={entry.step} asChild variant="outline" size="sm" className="rounded-full">
            <Link href={fromProfile(entry.path)}>
              <Pencil /> {entry.label}
            </Link>
          </Button>
        ))}
      </div>
    </Card>
  );
};

export const NextCheck = function ({ at, className }: { at: string | null; className?: string }) {
  return (
    <Notice
      tone="warning"
      className={className}
      title={at ? `We'll check in on ${formatDate(at)}` : "Keep your profile fresh"}
    >
      After 60 days without activity we ask if you&apos;re still looking. No reply in 14 days pauses your profile.
    </Notice>
  );
};
