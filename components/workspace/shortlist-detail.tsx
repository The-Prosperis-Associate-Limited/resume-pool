"use client";

import {
  Briefcase,
  Check,
  Columns3,
  History,
  Info,
  MapPin,
  MessageSquare,
  Pencil,
  Search,
  UserX,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CvTopBar } from "@/components/pool/cv-parts";
import { titleOf } from "@/components/pool/pool-result-card";
import { UnlockButton } from "@/components/pool/unlock-button";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { COLUMN, DETAIL_GRID, DetailHero } from "@/components/shared/detail-hero";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { formatNaira, formatYears } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import type { APIResponse } from "@/types/response";
import type { ShortlistActivity, ShortlistEntry, ShortlistPage, ShortlistShow } from "@/types/workspace";
import { ShortlistCompare } from "./shortlist-compare";
import { ShortlistFeed } from "./shortlist-parts";
import { ShortlistNameDialog } from "./shortlists-page";

const COMPARE_MAX = 3;
const ROW_GRID =
  "md:grid md:grid-cols-[2rem_minmax(0,2.2fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto] md:items-center md:gap-4";

const SHOW_EMPTY: Record<ShortlistShow, { title: string; description: string }> = {
  ALL: {
    title: "Nobody on this shortlist yet",
    description: "Open a candidate from the search and choose Shortlist. Everyone on your team sees the same list.",
  },
  UNLOCKED: {
    title: "No unlocked CVs here yet",
    description: "Once your team unlocks someone on this list, their name and contact details show here.",
  },
  LOCKED: {
    title: "Everyone here is unlocked",
    description: "Every candidate on this list is already unlocked by your team.",
  },
};

const ignore = () => undefined;

interface RowProps {
  shortlistId: string;
  entry: ShortlistEntry;
  selected: boolean;
  canSelect: boolean;
  onToggle: () => void;
}

const EntryRow = function ({ shortlistId, entry, selected, canSelect, onToggle }: RowProps) {
  const [removing, setRemoving] = useState(false);
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.shortlistEntry(shortlistId, entry.public_ref),
    method: "delete",
    onSuccessMessage: "Removed from the shortlist",
    onSuccess: () => setRemoving(false),
  });
  const { preview } = entry;
  const name = entry.identity?.name ?? entry.public_ref;
  const href = entry.unlocked ? `/dashboard/unlocked/${entry.public_ref}` : `/dashboard/search/${entry.public_ref}`;
  const added = `Added ${relativeTime(entry.added_at)}${entry.added_by ? ` by ${entry.added_by.split(/\s+/)[0]}` : ""}`;

  const removeButton = (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-muted-foreground"
      aria-label={`Remove ${name} from the shortlist`}
      onClick={() => setRemoving(true)}
    >
      <X />
    </Button>
  );

  const dialog = (
    <ConfirmDialog
      isOpen={removing}
      onOpenChange={setRemoving}
      title={`Remove ${name}?`}
      description="They come off this shortlist for your whole team. You can add them back at any time."
      confirmLabel="Remove"
      icon={X}
      onConfirm={() => remove.mutate()}
      isLoading={remove.isPending}
    />
  );

  if (!preview) {
    return (
      <div className={cn("bg-page flex items-center gap-3 px-4 py-3.5 sm:px-5", ROW_GRID)}>
        <span className="hidden md:block" />
        <div className="flex min-w-0 flex-1 items-center gap-3 md:col-span-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] border border-dashed bg-white">
            <UserX className="text-muted-foreground size-4" />
          </span>
          <p className="text-muted-foreground min-w-0 text-[13px]">
            <b className="text-ink-2">{entry.public_ref}</b> is no longer in the pool. They may have paused, been hired
            or hidden their profile from your company.
          </p>
        </div>
        <div className="flex justify-end">{removeButton}</div>
        {dialog}
      </div>
    );
  }

  const place = [preview.location.city, preview.location.state].filter(Boolean).join(", ");
  const facts = [
    { icon: Briefcase, text: preview.roles.length ? formatYears(preview.months_experience) : "New to work" },
    { icon: MapPin, text: place || "Not given" },
    {
      icon: Wallet,
      text: preview.salary ? `${formatNaira(preview.salary.min)}–${formatNaira(preview.salary.max)}` : "No ask given",
    },
  ];
  const toggleLabel = selected ? `Take ${name} out of the comparison` : `Add ${name} to the comparison`;

  return (
    <div
      className={cn(
        "ease-smooth px-4 py-3.5 transition-colors duration-200 sm:px-5",
        ROW_GRID,
        selected ? "bg-brand-50/70" : "hover:bg-page/70",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={!selected && !canSelect}
        aria-pressed={selected}
        aria-label={toggleLabel}
        title={!selected && !canSelect ? `Compare up to ${COMPARE_MAX} at a time` : undefined}
        className={cn(
          "hidden size-5 place-items-center rounded-[6px] border-[1.5px] transition-colors disabled:opacity-40 md:grid",
          selected ? "border-primary bg-primary text-white" : "border-line-strong hover:border-primary bg-white",
        )}
      >
        {selected && <Check className="size-3.5" strokeWidth={3} />}
      </button>

      <div className="flex min-w-0 items-start gap-3">
        {entry.identity?.name ? (
          <InitialsAvatar name={entry.identity.name} src={entry.identity.photo_url} size="md" />
        ) : (
          <AnonAvatar className="size-9.5 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <Link href={href} className="hover:text-primary truncate font-bold transition-colors">
              {titleOf(preview)}
            </Link>
            {entry.unlocked && (
              <span className="bg-success-50 text-success inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[11px] font-bold md:hidden">
                Unlocked
              </span>
            )}
          </div>
          <p className="text-muted-foreground truncate text-xs">
            {entry.identity?.name ? `${entry.identity.name} · ` : `${entry.public_ref} · `}
            {added}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          disabled={!selected && !canSelect}
          aria-pressed={selected}
          aria-label={toggleLabel}
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-[10px] border transition-colors disabled:opacity-40 md:hidden",
            selected ? "border-primary bg-primary text-white" : "text-muted-foreground bg-white",
          )}
        >
          {selected ? <Check className="size-4" /> : <Columns3 className="size-4" />}
        </button>
      </div>

      <ul className="text-muted-foreground [&_svg]:text-subtle mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] font-medium md:contents [&_li]:inline-flex [&_li]:min-w-0 [&_li]:items-center [&_li]:gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
        {facts.map(({ icon: Icon, text }) => (
          <li key={text} className="md:text-ink-2 md:text-[13px]">
            <Icon className="md:hidden" />
            <span className="truncate">{text}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-end gap-1.5 md:mt-0">
        {entry.unlocked ? (
          <>
            <Button asChild size="sm" variant="soft" className="md:px-2.25" title={`Message ${name}`}>
              <Link href={`/dashboard/unlocked/${entry.public_ref}#contact`}>
                <MessageSquare /> <span className="md:sr-only">Message</span>
              </Link>
            </Button>
            <UnlockButton
              publicRef={entry.public_ref}
              title={titleOf(preview)}
              unlocked
              onUnlocked={ignore}
              size="sm"
            />
          </>
        ) : (
          <>
            <Button asChild size="sm" variant="outline">
              <Link href={href}>View</Link>
            </Button>
            <UnlockButton
              publicRef={entry.public_ref}
              title={titleOf(preview)}
              unlocked={false}
              onUnlocked={ignore}
              size="sm"
            />
          </>
        )}
        {removeButton}
      </div>
      {dialog}
    </div>
  );
};

const ActivityCard = function ({ id }: { id: string }) {
  const { data } = useGetData<APIResponse<ShortlistActivity[]>>({
    url: API_ENDPOINTS.client.shortlistActivity(id),
    staleTime: 0,
  });
  const items = data?.data;

  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <History className="text-primary" /> Activity
          </>
        }
        sub="What your team changed on this list"
      />
      <div className="mt-4">
        {!items ? (
          <div className="grid gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-9 rounded-[10px]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-muted-foreground bg-page rounded-[12px] px-3.5 py-3 text-[13px]">
            Adds, removals and renames show here as your team makes them.
          </p>
        ) : (
          <ShortlistFeed items={items} />
        )}
      </div>
    </Card>
  );
};

const HowItWorks = function () {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Info className="text-primary" /> How this list works
          </>
        }
      />
      <ul className="text-ink-2 [&_li]:before:bg-brand-500 mt-3 grid gap-2.5 text-[13px] [&_li]:flex [&_li]:gap-2.5 [&_li]:before:mt-[7px] [&_li]:before:size-1.5 [&_li]:before:shrink-0 [&_li]:before:rounded-full">
        <li>Everyone on your team sees the same list and can add or remove candidates.</li>
        <li>Locked candidates stay anonymous until someone on your team unlocks them.</li>
        <li>Each unlock uses one of your team&apos;s unlocks and is confirmed one candidate at a time.</li>
        <li>Pick up to {COMPARE_MAX} candidates to compare them side by side.</li>
      </ul>
    </Card>
  );
};

export const ShortlistDetail = function ({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [show, setShow] = useState<ShortlistShow>("ALL");
  const [renaming, setRenaming] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [picked, setPicked] = useState<ShortlistEntry[]>([]);
  const { data, error } = useGetData<ShortlistPage>({
    url: API_ENDPOINTS.client.shortlistPage(id, page, show),
    staleTime: 0,
    silentErrors: true,
    retry: false,
    keepPrevious: true,
  });

  const back = { href: "/dashboard/shortlists", label: "Shortlists" };

  if (error) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <CvTopBar back={back} current="Not found" />
        <EmptyState
          art={<ShortlistArt className="h-24 w-32" />}
          title="This shortlist isn't available"
          description={error.message}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-40 rounded-[22px]" />
        <div className={DETAIL_GRID}>
          <Skeleton className="h-96 rounded-[18px]" />
          <Skeleton className="h-64 rounded-[18px]" />
        </div>
      </div>
    );
  }

  const { shortlist, counts } = data;
  const toggle = (entry: ShortlistEntry) =>
    setPicked((current) =>
      current.some((item) => item.public_ref === entry.public_ref)
        ? current.filter((item) => item.public_ref !== entry.public_ref)
        : current.length < COMPARE_MAX
          ? [...current, entry]
          : current,
    );
  const empty = SHOW_EMPTY[show];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 pb-20">
      <CvTopBar
        back={back}
        current={shortlist.name}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRenaming(true)}>
              <Pencil /> Rename
            </Button>
            <Button asChild size="sm">
              <Link href="/dashboard/search">
                <Search /> Find more
              </Link>
            </Button>
          </>
        }
      />

      <DetailHero
        avatar={
          <span className="bg-brand-50 grid size-14 shrink-0 place-items-center rounded-[16px]">
            <ShortlistArt className="h-9 w-12" />
          </span>
        }
        title={shortlist.name}
        sub={`Shared with your team${shortlist.created_by ? ` · started by ${shortlist.created_by}` : ""} · updated ${formatDate(shortlist.updated_at)}`}
        facts={[
          ["Candidates", counts.ALL],
          ["Unlocked", counts.UNLOCKED],
          ["Still locked", counts.LOCKED - counts.unavailable],
          ["No longer in pool", counts.unavailable],
        ]}
      />

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <Card className="gap-0 overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
              <AppTabs<ShortlistShow>
                value={show}
                onValueChange={(next) => {
                  setShow(next);
                  setPage(1);
                }}
                tabs={[
                  { value: "ALL", label: "All", count: counts.ALL },
                  { value: "UNLOCKED", label: "Unlocked", count: counts.UNLOCKED },
                  { value: "LOCKED", label: "Locked", count: counts.LOCKED },
                ]}
              />
              <p className="text-muted-foreground text-xs">Tick up to {COMPARE_MAX} to compare</p>
            </div>

            {data.data.length > 0 && (
              <div
                className={cn(
                  "text-muted-foreground bg-page hidden border-b px-5 py-2 text-[11.5px] font-semibold tracking-wide uppercase",
                  ROW_GRID,
                )}
              >
                <span />
                <span>Candidate</span>
                <span>Experience</span>
                <span>Location</span>
                <span>Salary ask</span>
                <span className="w-56 text-right">Actions</span>
              </div>
            )}

            {data.data.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  art={<ShortlistArt className="h-24 w-32" />}
                  title={empty.title}
                  description={empty.description}
                  action={
                    show === "ALL" ? (
                      <Button asChild>
                        <Link href="/dashboard/search">Search talent</Link>
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            ) : (
              <Stagger key={`${show}-${page}`} step={0.035} className="divide-line-2 divide-y">
                {data.data.map((entry) => (
                  <StaggerItem key={entry.public_ref}>
                    <EntryRow
                      shortlistId={id}
                      entry={entry}
                      selected={picked.some((item) => item.public_ref === entry.public_ref)}
                      canSelect={picked.length < COMPARE_MAX}
                      onToggle={() => toggle(entry)}
                    />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </Card>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            noun="candidate"
            onPageChange={setPage}
          />
        </div>

        <div className={COLUMN}>
          <ActivityCard id={id} />
          <HowItWorks />
        </div>
      </div>

      <AnimatePresence>
        {picked.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={SPRING}
            className="bg-foreground fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-lg items-center gap-3 rounded-[16px] px-4 py-3 text-white shadow-lg sm:inset-x-6"
          >
            <div className="flex -space-x-2">
              {picked.map((entry) =>
                entry.identity?.name ? (
                  <InitialsAvatar
                    key={entry.public_ref}
                    name={entry.identity.name}
                    src={entry.identity.photo_url}
                    size="sm"
                    round
                    className="ring-foreground ring-2"
                  />
                ) : (
                  <AnonAvatar key={entry.public_ref} className="ring-foreground size-8 rounded-full ring-2" />
                ),
              )}
            </div>
            <p className="min-w-0 flex-1 text-[13px]">
              <b>{picked.length}</b> of {COMPARE_MAX} picked
              <span className="hidden text-white/60 sm:inline">{picked.length < 2 ? " · pick one more" : ""}</span>
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="text-white/80 hover:bg-white/10 hover:text-white"
              onClick={() => setPicked([])}
            >
              Clear
            </Button>
            <Button variant="white" size="sm" disabled={picked.length < 2} onClick={() => setComparing(true)}>
              <Columns3 /> Compare
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <ShortlistNameDialog isOpen={renaming} onOpenChange={setRenaming} list={shortlist} />
      <ShortlistCompare isOpen={comparing} onOpenChange={setComparing} entries={picked} />
    </div>
  );
};
