"use client";

import {
  Bell,
  Bookmark,
  BriefcaseBusiness,
  Folder,
  LockOpen,
  MapPin,
  MessagesSquare,
  PartyPopper,
  Plus,
  Sparkles,
  Star,
  Trophy,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Meter } from "@/components/charts/meter";
import { StackedBars } from "@/components/charts/stacked-bars";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { MessagesArt, SavedSearchArt, ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CardHead } from "@/components/shared/card-head";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatNairaFull, periodOf } from "@/lib/billing";
import { formatCount, relativeTime } from "@/lib/dashboard";
import { SPRING } from "@/lib/motion";
import { formatNaira, formatYears } from "@/lib/onboarding";
import { fromSavedQuery, queryChips, writePoolQuery } from "@/lib/pool";
import { cn } from "@/lib/utils";
import type { Subscription } from "@/types/billing";
import type { CompanyThread } from "@/types/messaging";
import type {
  SavedSearch,
  Shortlist,
  Team,
  WorkspaceActivity,
  WorkspaceHome,
  WorkspacePeriod,
  WorkspacePicks,
} from "@/types/workspace";

const PERIOD_WORDS: Record<WorkspacePeriod, string> = {
  today: "today",
  week: "in the last 7 days",
  month: "in the last 30 days",
};

const PREVIOUS_WORDS: Record<WorkspacePeriod, string> = {
  today: "yesterday",
  week: "the 7 days before",
  month: "the 30 days before",
};

export const FOLDER_TONES = [
  "bg-brand-50 text-primary",
  "bg-info-50 text-info",
  "bg-violet-50 text-violet",
  "bg-highlight-50 text-warn",
];

const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--brand-300)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

const searchHref = (search: SavedSearch) => {
  const query = writePoolQuery(fromSavedQuery(search.query));
  return query ? `/dashboard/search?${query}` : "/dashboard/search";
};

const CardSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <div className="mt-4 grid gap-2.5">
    {Array.from({ length: rows }, (_, index) => (
      <Skeleton key={index} className="h-14 rounded-[14px]" />
    ))}
  </div>
);

const ViewAll = ({ href, label = "See all" }: { href: string; label?: string }) => (
  <Button asChild variant="ghost" size="xs" className="text-primary shrink-0">
    <Link href={href}>{label}</Link>
  </Button>
);

export const SavedAlertsCard = function ({ searches }: { searches: SavedSearch[] | undefined }) {
  const shown = [...(searches ?? [])].sort((a, b) => b.new_count - a.new_count).slice(0, 3);

  return (
    <Card className="h-full gap-0 p-5">
      <CardHead
        title={
          <>
            <Bell className="text-primary" /> Saved search alerts
          </>
        }
        sub="New matches since you last looked"
        aside={<ViewAll href="/dashboard/saved-searches" label="Manage" />}
      />
      {!searches ? (
        <CardSkeleton />
      ) : shown.length === 0 ? (
        <div className="grid place-items-center gap-2 py-5 text-center">
          <SavedSearchArt className="h-16 w-24" />
          <p className="text-sm font-semibold">No saved searches yet</p>
          <p className="text-muted-foreground max-w-xs text-xs">
            Save a search and we&apos;ll email you when new reviewed CVs match it.
          </p>
          <Button asChild size="sm" variant="soft" className="mt-1">
            <Link href="/dashboard/search">Start a search</Link>
          </Button>
        </div>
      ) : (
        <Stagger step={0.05} className="mt-4 grid gap-2.5">
          {shown.map((search, index) => {
            const chips = queryChips(fromSavedQuery(search.query)).map((chip) => chip.label);
            return (
              <StaggerItem key={search.id}>
                <Link
                  href={searchHref(search)}
                  className="ease-smooth hover:border-brand-200 flex items-center gap-3 rounded-[14px] border px-3.5 py-3 transition-[border-color,transform] duration-300 hover:translate-x-0.5"
                >
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-[11px]",
                      FOLDER_TONES[index % FOLDER_TONES.length],
                    )}
                  >
                    <BriefcaseBusiness className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[13.5px]">{search.name}</b>
                    <span className="text-muted-foreground block truncate text-xs">
                      {chips.length ? chips.join(" · ") : "Everyone in the pool"}
                      {search.alerts_enabled ? " · emailed daily" : ""}
                    </span>
                  </span>
                  {search.new_count > 0 ? (
                    <span className="bg-primary rounded-full px-2 py-0.5 text-[11.5px] font-extrabold text-white tabular-nums">
                      +{formatCount(search.new_count)}
                    </span>
                  ) : (
                    <span className="text-subtle text-xs font-semibold">Up to date</span>
                  )}
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </Card>
  );
};

const changeOf = (value: number, previous: number, period: WorkspacePeriod) => {
  if (previous === 0) return value > 0 ? { label: `+${formatCount(value)}`, trend: "up" as const } : undefined;
  const change = Math.round(((value - previous) / previous) * 100);
  if (change === 0) return { label: `Same as ${PREVIOUS_WORDS[period]}`, trend: "flat" as const };
  return {
    label: `${change > 0 ? "↑" : "↓"} ${Math.abs(change)}%`,
    trend: change > 0 ? ("up" as const) : ("down" as const),
  };
};

export const HomeKpis = function ({ home, period }: { home: WorkspaceHome | undefined; period: WorkspacePeriod }) {
  if (!home) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-30 rounded-[18px]" />
        ))}
      </div>
    );
  }

  const { unlocked, shortlisted, reply_rate: reply, hired } = home.kpis;

  return (
    <Stagger key={period} step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        icon={LockOpen}
        label="CVs unlocked"
        value={unlocked.value}
        delta={changeOf(unlocked.value, unlocked.previous, period)}
        footer={`${PERIOD_WORDS[period]}${unlocked.people ? `, by ${unlocked.people} ${unlocked.people === 1 ? "person" : "people"}` : ""}`}
      />
      <StatCard
        icon={Bookmark}
        tone="violet"
        label="Shortlisted"
        value={shortlisted.value}
        footer={`${formatCount(shortlisted.total)} across ${shortlisted.folders} folder${shortlisted.folders === 1 ? "" : "s"}`}
      />
      <StatCard
        icon={MessagesSquare}
        tone="info"
        label="Reply rate"
        value={reply.value ?? undefined}
        suffix="%"
        display={reply.value === null ? "–" : undefined}
        footer={
          reply.started
            ? `${reply.answered} of ${reply.started} new conversation${reply.started === 1 ? "" : "s"} answered`
            : `No new conversations ${PERIOD_WORDS[period]}`
        }
      />
      <StatCard
        icon={Trophy}
        tone="amber"
        label="Hired"
        value={hired.value}
        footer={hired.roles.length ? hired.roles.join(", ") : `Confirmed hires ${PERIOD_WORDS[period]}`}
      />
    </Stagger>
  );
};

export const PicksCard = function ({ picks }: { picks: WorkspacePicks | undefined }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Sparkles className="text-highlight" /> Picked for you
          </>
        }
        sub={
          picks?.based_on.length
            ? `Close to the roles your team unlocks and shortlists: ${picks.based_on.join(", ")}. Anonymised until you unlock.`
            : "Close to the roles your team unlocks and shortlists. Anonymised until you unlock."
        }
        aside={<ViewAll href="/dashboard/search" />}
      />
      {!picks ? (
        <div className="mt-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-40 rounded-[16px]" />
          ))}
        </div>
      ) : picks.candidates.length === 0 ? (
        <p className="bg-page text-muted-foreground mt-4 rounded-[14px] p-4 text-[13px]">
          {picks.based_on.length
            ? "No new candidates match those roles right now. We'll show them here as they join the pool."
            : "Unlock or shortlist a few CVs and we'll suggest similar candidates here."}
        </p>
      ) : (
        <Stagger
          step={0.06}
          className="-mx-1 mt-4 grid snap-x snap-mandatory scrollbar-none auto-cols-[78%] grid-flow-col gap-3.5 overflow-x-auto px-1 pb-1 sm:auto-cols-[45%] lg:grid-flow-row lg:grid-cols-4 lg:overflow-visible"
        >
          {picks.candidates.map((candidate, index) => (
            <StaggerItem key={candidate.public_ref} className="snap-start">
              <motion.div whileHover={{ y: -3 }} transition={SPRING} className="h-full">
                <Link
                  href={`/dashboard/search/${candidate.public_ref}`}
                  className="hover:shadow-card flex h-full flex-col gap-3 rounded-[16px] border bg-white p-4 transition-shadow"
                >
                  <span className="flex items-center gap-2.5">
                    <AnonAvatar className="size-9.5 shrink-0" />
                    <span className="min-w-0">
                      <b className="line-clamp-1 text-[13.5px]">{candidate.headline ?? candidate.target_roles[0]}</b>
                      <span className="text-muted-foreground block text-xs">
                        {candidate.public_ref} · {formatYears(candidate.months_experience)}
                      </span>
                    </span>
                  </span>
                  {candidate.match !== null && (
                    <span className="text-brand-700 flex items-center gap-2 text-xs font-bold">
                      {candidate.match}%
                      <Meter value={candidate.match} delay={index * 0.08} className="flex-1" label="Match" />
                    </span>
                  )}
                  <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {candidate.location.city ?? candidate.location.state}
                      {candidate.salary
                        ? ` · ${formatNaira(candidate.salary.min)}–${formatNaira(candidate.salary.max)}`
                        : ""}
                    </span>
                  </span>
                  <span className="mt-auto flex flex-wrap gap-1.5">
                    {candidate.skills.slice(0, 2).map((skill) => (
                      <span
                        key={skill}
                        className="bg-line-2 text-ink-2 rounded-[7px] px-2 py-0.5 text-[11.5px] font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </span>
                </Link>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </Card>
  );
};

const dayLabel = (day: string, index: number, count: number) =>
  index === count - 1 ? "Today" : String(Number(day.slice(8, 10)));

export const TeammateUnlocks = function ({
  home,
  allowance,
}: {
  home: WorkspaceHome | undefined;
  allowance: number | null;
}) {
  const series = home?.unlocks_by_member.series ?? [];

  return (
    <Card className="gap-0 p-5">
      <CardHead
        title="Unlocks by teammate"
        sub={`Last 14 days${allowance ? ` · your daily allowance is ${allowance}` : ""}`}
        aside={
          series.length > 0 && (
            <ul className="hidden flex-wrap justify-end gap-x-3 gap-y-1 sm:flex">
              {series.map((entry, index) => (
                <li
                  key={entry.user_id ?? "former"}
                  className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold"
                >
                  <i
                    className="size-2.5 rounded-[3px]"
                    style={{ background: SERIES_COLORS[index % SERIES_COLORS.length] }}
                  />
                  {entry.is_you ? "You" : firstName(entry.name)}
                </li>
              ))}
            </ul>
          )
        }
      />
      {!home ? (
        <Skeleton className="mt-4 h-48 rounded-[14px]" />
      ) : series.length === 0 ? (
        <p className="bg-page text-muted-foreground mt-4 rounded-[14px] p-4 text-[13px]">
          No unlocks in the last 14 days. Each teammate&apos;s unlocks show here, day by day.
        </p>
      ) : (
        <div className="mt-4">
          <StackedBars
            height={190}
            ariaLabel="Unlocks per day by teammate over the last 14 days"
            labels={home.unlocks_by_member.days.map((day, index, all) => dayLabel(day, index, all.length))}
            series={series.map((entry, index) => ({
              name: entry.is_you ? "You" : entry.name,
              color: SERIES_COLORS[index % SERIES_COLORS.length],
              values: entry.data,
            }))}
          />
        </div>
      )}
    </Card>
  );
};

export const ShortlistFolders = function ({ lists }: { lists: Shortlist[] | undefined }) {
  const shown = lists?.slice(0, 4);

  return (
    <Card className="gap-0 p-5">
      <CardHead
        title="Shortlists"
        sub="Folders your whole team shares"
        aside={
          <Button asChild variant="soft" size="xs">
            <Link href="/dashboard/shortlists">
              <Plus /> New folder
            </Link>
          </Button>
        }
      />
      {!shown ? (
        <CardSkeleton rows={2} />
      ) : shown.length === 0 ? (
        <div className="grid place-items-center gap-2 py-5 text-center">
          <ShortlistArt className="h-16 w-24" />
          <p className="text-sm font-semibold">No shortlists yet</p>
          <p className="text-muted-foreground max-w-xs text-xs">
            Shortlist candidates from search to compare them with your team.
          </p>
        </div>
      ) : (
        <Stagger step={0.05} className="mt-4 grid gap-3 sm:grid-cols-2">
          {shown.map((list, index) => (
            <StaggerItem key={list.id}>
              <Link
                href={`/dashboard/shortlists/${list.id}`}
                className="ease-smooth hover:shadow-card to-page/60 block rounded-[14px] border bg-linear-to-b from-white p-3.5 transition-[box-shadow,transform] duration-300 hover:-translate-y-px"
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-[10px]",
                      FOLDER_TONES[index % FOLDER_TONES.length],
                    )}
                  >
                    {index === 3 ? <Star className="size-4" /> : <Folder className="size-4" />}
                  </span>
                  <span className="min-w-0">
                    <b className="block truncate text-[13.5px]">{list.name}</b>
                    <span className="text-muted-foreground text-xs">
                      {list.count} candidate{list.count === 1 ? "" : "s"}
                    </span>
                  </span>
                </span>
                <span className="text-subtle mt-3 block text-xs">Updated {relativeTime(list.updated_at)}</span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </Card>
  );
};

export const MessagesCard = function ({ threads }: { threads: CompanyThread[] | undefined }) {
  const shown = threads?.slice(0, 3);
  const unread = threads?.filter((thread) => thread.unread > 0).length ?? 0;

  return (
    <Card className="gap-0 py-5">
      <CardHead
        className="px-5"
        title={
          <>
            Messages
            {unread > 0 && (
              <span className="bg-brand-50 text-brand-700 rounded-full px-2 py-0.5 text-[11px] font-bold">
                {unread} new
              </span>
            )}
          </>
        }
        aside={<ViewAll href="/dashboard/messages" label="Inbox" />}
      />
      {!shown ? (
        <div className="px-5">
          <CardSkeleton />
        </div>
      ) : shown.length === 0 ? (
        <div className="grid place-items-center gap-2 px-5 py-5 text-center">
          <MessagesArt className="h-16 w-24" />
          <p className="text-muted-foreground max-w-xs text-xs">
            Message a candidate from their unlocked CV. Replies land here.
          </p>
        </div>
      ) : (
        <ul className="mt-2">
          {shown.map((thread) => {
            const name = thread.candidate.name ?? thread.candidate.headline ?? thread.candidate.public_ref;
            return (
              <li key={thread.id}>
                <Link
                  href={`/dashboard/messages/${thread.id}`}
                  className="hover:bg-page flex gap-3 px-5 py-3 transition-colors"
                >
                  <InitialsAvatar name={name} src={thread.candidate.photo_url} size="sm" round />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <b className="flex items-center gap-1.5 truncate text-[13.5px]">
                        {name}
                        {thread.unread > 0 && <i className="bg-brand-600 size-1.75 shrink-0 rounded-full" />}
                      </b>
                      {thread.last_message_at && (
                        <span className="text-subtle shrink-0 text-[11px]">{relativeTime(thread.last_message_at)}</span>
                      )}
                    </span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {thread.last_side === "COMPANY" ? "You: " : ""}
                      {thread.last_message ?? "No messages yet"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
};

const ACTIVITY: Record<WorkspaceActivity["kind"], { icon: LucideIcon; tone: string }> = {
  UNLOCK: { icon: LockOpen, tone: "bg-brand-50 text-primary" },
  SHORTLIST: { icon: Bookmark, tone: "bg-violet-50 text-violet" },
  HIRED: { icon: Trophy, tone: "bg-highlight-50 text-warn" },
  HIRE_MARKED: { icon: PartyPopper, tone: "bg-highlight-50 text-warn" },
  JOINED: { icon: UserPlus, tone: "bg-line-2 text-ink-2" },
};

const ActivityLine = function ({ item }: { item: WorkspaceActivity }) {
  const who = <b className="font-semibold">{item.actor.is_you ? "You" : firstName(item.actor.name)}</b>;
  const role = item.candidate && (
    <>
      <b className="font-semibold">{item.candidate.title ?? "a candidate"}</b>{" "}
      <span className="text-muted-foreground">{item.candidate.public_ref}</span>
    </>
  );

  switch (item.kind) {
    case "UNLOCK":
      return (
        <>
          {who} unlocked {role}
        </>
      );
    case "SHORTLIST":
      return (
        <>
          {who} added {role} to <b className="font-semibold">{item.shortlist?.name}</b>
        </>
      );
    case "HIRED":
      return (
        <>
          {who} hired {role}
        </>
      );
    case "HIRE_MARKED":
      return (
        <>
          {who} marked {role} as hired
        </>
      );
    case "JOINED":
      return item.actor.is_you ? (
        <>You joined the team</>
      ) : (
        <>
          <b className="font-semibold">{item.actor.name}</b> joined the team
        </>
      );
  }
};

export const TeamActivity = function ({ activity }: { activity: WorkspaceActivity[] | undefined }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Team activity" aside={<ViewAll href="/dashboard/team" label="Team" />} />
      {!activity ? (
        <CardSkeleton />
      ) : (
        <ol className="before:bg-line-2 relative mt-3.5 grid gap-3.5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px">
          {activity.slice(0, 5).map((item, index) => {
            const { icon: Icon, tone } = ACTIVITY[item.kind];
            return (
              <motion.li
                key={`${item.kind}-${item.at}-${index}`}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING, delay: 0.1 + index * 0.05 }}
                className="relative flex gap-3"
              >
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] ring-4 ring-white", tone)}>
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[13px] leading-snug">
                    <ActivityLine item={item} />
                  </p>
                  <p className="text-subtle mt-0.5 text-[11px]">{relativeTime(item.at)}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </Card>
  );
};

export const PlanCard = function ({
  current,
  team,
}: {
  current: Subscription | null | undefined;
  team: Team | undefined;
}) {
  if (current === undefined) return <Skeleton className="h-44 rounded-[18px]" />;

  if (!current) {
    return (
      <div className="from-highlight-50 border-highlight/25 rounded-[18px] border bg-linear-150 to-white to-60% p-4.5">
        <p className="font-bold">No active plan</p>
        <p className="text-muted-foreground mt-1 text-[13px]">
          Browsing the pool is free. A plan unlocks full CVs and adds seats for your team.
        </p>
        <Button asChild variant="dark" size="sm" className="mt-4 w-full">
          <Link href="/dashboard/billing">Compare plans</Link>
        </Button>
      </div>
    );
  }

  const seats = team?.seats;

  return (
    <div className="from-highlight-50 border-highlight/25 rounded-[18px] border bg-linear-150 to-white to-60% p-4.5">
      <div className="flex items-center gap-3">
        <span className="from-faint/50 to-faint grid size-9.5 shrink-0 place-items-center rounded-[12px] bg-linear-135 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]">
          <Star className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <b className="block">{current.plan_name} plan</b>
          <span className="text-muted-foreground text-xs">
            {formatNairaFull(current.amount)}
            {current.is_upgrade ? " upgrade" : ` / ${periodOf(current.billing_period).per}`}
            {current.ends_at ? ` · ends ${formatDate(current.ends_at, false)}` : ""}
          </span>
        </div>
        <span className="bg-success-50 text-success inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-bold">
          <i className="bg-success size-1.5 rounded-full" /> Active
        </span>
      </div>
      {seats && (
        <>
          <p className="mt-4 flex justify-between text-xs font-semibold">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Users className="size-3.5" /> Seats
            </span>
            <span>
              {seats.used} of {seats.limit}
            </span>
          </p>
          <Meter
            value={(seats.used / Math.max(1, seats.limit)) * 100}
            className="mt-1.5"
            fillClassName="bg-highlight"
            label="Seats used"
          />
        </>
      )}
      <div className="mt-4 flex gap-2">
        <Button asChild variant="dark" size="sm" className="flex-1">
          <Link href="/dashboard/billing">Compare plans</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/billing">Billing</Link>
        </Button>
      </div>
    </div>
  );
};
