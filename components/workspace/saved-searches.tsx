"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Bell,
  BellRing,
  BookmarkPlus,
  Briefcase,
  Info,
  LockOpen,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Sparkline } from "@/components/charts/sparkline";
import { FormInput } from "@/components/form/form-input";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { SavedSearchArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { COLUMN, DETAIL_GRID } from "@/components/shared/detail-hero";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { formatCount, relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import {
  formatDuration,
  fromSavedQuery,
  listedAgo,
  poolApiParams,
  queryChips,
  type PoolApiQuery,
  type PoolQuery,
  writePoolQuery,
} from "@/lib/pool";
import { savedSearchNameSchema, type SavedSearchNameValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { SavedSearch, SavedSearchMatch } from "@/types/workspace";

type Show = "ALL" | "NEW" | "ALERTS";

const sameQuery = (a: PoolApiQuery, b: PoolApiQuery) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => (a[key] ?? "") === (b[key] ?? ""));
};

export const savedSearchHref = (search: Pick<SavedSearch, "id" | "query">) => {
  const params = new URLSearchParams(writePoolQuery(fromSavedQuery(search.query)));
  params.set("saved", search.id);
  return `/dashboard/search?${params}`;
};

const QueryChips = function ({ query }: { query: PoolQuery }) {
  const chips = queryChips(query);
  if (!chips.length) return <span className="text-muted-foreground text-xs">Every live profile</span>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((chip) => (
        <span key={chip.key} className="bg-line-2 text-ink-2 rounded-[7px] px-2.25 py-0.75 text-xs font-semibold">
          {chip.label}
        </span>
      ))}
    </div>
  );
};

const NameDialog = function ({
  open,
  onOpenChange,
  title,
  description,
  initial,
  submitLabel,
  isPending,
  onSubmit,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  initial: string;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: SavedSearchNameValues) => void;
  children?: React.ReactNode;
}) {
  const { control, handleSubmit, formState } = useForm<SavedSearchNameValues>({
    resolver: zodResolver(savedSearchNameSchema),
    values: { name: initial },
  });

  return (
    <AppDialog
      isOpen={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      isSubmitting={isPending}
      primaryAction={{ label: submitLabel, form: "saved-search-name", isLoading: isPending }}
    >
      <form id="saved-search-name" onSubmit={handleSubmit(onSubmit)} className="grid gap-3" noValidate>
        <FormInput<SavedSearchNameValues>
          control={control}
          errors={formState.errors}
          name="name"
          label="Name"
          maxLength={60}
        />
        {children}
      </form>
    </AppDialog>
  );
};

interface SaveSearchButtonProps {
  query: PoolQuery;
  savedId?: string | null;
}

export const SaveSearchButton = function ({ query, savedId }: SaveSearchButtonProps) {
  const [open, setOpen] = useState(false);
  const chips = queryChips(query);
  const params = poolApiParams(query);
  const { data } = useGetData<APIResponse<SavedSearch[]>>({
    url: API_ENDPOINTS.client.savedSearches,
    shouldFetch: !!savedId,
  });
  const saved = savedId ? data?.data.find((search) => search.id === savedId) : undefined;
  const changed = !!saved && !sameQuery(saved.query, params);
  const suggested =
    chips
      .map((chip) => chip.label.replace(/[“”]/g, ""))
      .join(", ")
      .slice(0, 60) || "All candidates";

  const save = useSubmitData<SavedSearchNameValues>({
    url: API_ENDPOINTS.client.savedSearches,
    getBody: (values) => ({ name: values.name, query: params }),
    onSuccessMessage: "Search saved. We'll email you new matches each morning.",
    onSuccess: () => setOpen(false),
  });
  const update = useSubmitData<void>({
    url: API_ENDPOINTS.client.savedSearch(savedId ?? ""),
    method: "patch",
    getBody: () => ({ query: params }),
    onSuccessMessage: saved ? `“${saved.name}” now uses these filters` : "Saved search updated",
  });

  return (
    <>
      <AnimatePresence initial={false}>
        {changed && (
          <motion.span
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={SPRING}
          >
            <Button size="sm" onClick={() => update.mutate()} disabled={update.isPending}>
              <RefreshCw /> Update “{saved.name}”
            </Button>
          </motion.span>
        )}
      </AnimatePresence>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <BookmarkPlus /> {saved ? "Save as new" : "Save search"}
      </Button>
      <NameDialog
        open={open}
        onOpenChange={setOpen}
        title="Save this search"
        description="When new profiles that match go live, you'll get one email digest in the morning and a count here."
        initial={suggested}
        submitLabel="Save search"
        isPending={save.isPending}
        onSubmit={(values) => save.mutate(values)}
      >
        {!!chips.length && (
          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <span
                key={chip.key}
                className="bg-brand-50 text-brand-700 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              >
                {chip.label}
              </span>
            ))}
          </div>
        )}
      </NameDialog>
    </>
  );
};

const AlertSwitch = function ({ search }: { search: SavedSearch }) {
  const toggle = useSubmitData<void>({
    url: API_ENDPOINTS.client.savedSearch(search.id),
    method: "patch",
    getBody: () => ({ alerts_enabled: !search.alerts_enabled }),
    onSuccessMessage: search.alerts_enabled ? "Email alerts off" : "Email alerts on",
  });
  const id = `alerts-${search.id}`;

  return (
    <label htmlFor={id} className="text-ink-2 inline-flex cursor-pointer items-center gap-2.5 text-xs font-semibold">
      <Switch
        id={id}
        checked={search.alerts_enabled}
        disabled={toggle.isPending}
        onCheckedChange={() => toggle.mutate()}
      />
      Morning email
    </label>
  );
};

const MatchRow = function ({ match }: { match: SavedSearchMatch }) {
  const place = [match.location.city, match.location.state].filter(Boolean).join(", ");

  return (
    <Link
      href={`/dashboard/search/${match.public_ref}`}
      className="hover:bg-line-2/60 -mx-2 flex items-center gap-3 rounded-[12px] px-2 py-2 transition-colors"
    >
      {match.unlocked ? (
        <span className="bg-brand-50 text-primary grid size-9 shrink-0 place-items-center rounded-[11px]">
          <LockOpen className="size-4" />
        </span>
      ) : (
        <AnonAvatar className="size-9" />
      )}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate text-[13px] font-bold">
          <span className="truncate">{match.title}</span>
          {match.is_new && (
            <span className="bg-brand-50 text-brand-700 shrink-0 rounded-full px-1.75 py-px text-[10.5px] font-bold">
              New
            </span>
          )}
          {match.unlocked && (
            <span className="bg-line-2 text-ink-2 shrink-0 rounded-full px-1.75 py-px text-[10.5px] font-bold">
              Unlocked
            </span>
          )}
        </p>
        <p className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-3 text-[11.5px]">
          <span className="inline-flex items-center gap-1">
            <Briefcase className="size-3" /> {formatDuration(match.months_experience)}
          </span>
          {place && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" /> {place}
            </span>
          )}
        </p>
      </div>
      <span className="text-subtle hidden shrink-0 text-[11px] sm:block">{listedAgo(match.listed_at)}</span>
    </Link>
  );
};

const SearchCard = function ({ search }: { search: SavedSearch }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const query = fromSavedQuery(search.query);
  const href = savedSearchHref(search);
  const weekly = search.weekly.map((week) => week.matches);
  const thisWeek = weekly.at(-1) ?? 0;
  const twelveWeeks = weekly.reduce((sum, value) => sum + value, 0);

  const seen = useSubmitData<void>({ url: API_ENDPOINTS.client.savedSearchSeen(search.id), silent: true });
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.savedSearch(search.id),
    method: "delete",
    onSuccessMessage: "Saved search deleted",
    onSuccess: () => setDeleting(false),
  });
  const rename = useSubmitData<SavedSearchNameValues>({
    url: API_ENDPOINTS.client.savedSearch(search.id),
    method: "patch",
    onSuccessMessage: "Saved search renamed",
    onSuccess: () => setRenaming(false),
  });

  const open = () => {
    if (search.new_count) seen.mutate();
    router.push(href);
  };

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <span className="bg-brand-50 text-primary grid size-10 shrink-0 place-items-center rounded-[12px]">
          <Search className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-[15px] font-bold">{search.name}</p>
            <AnimatePresence>
              {search.new_count > 0 && (
                <motion.span
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={SPRING}
                  className="bg-primary shrink-0 rounded-full px-2.25 py-0.5 text-[11px] font-bold text-white"
                >
                  {search.new_count} new
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <p className="text-muted-foreground text-xs">
            Saved {formatDate(search.created_at)} ·{" "}
            {search.last_checked_at
              ? `last emailed ${relativeTime(search.last_checked_at)}`
              : search.alerts_enabled
                ? "first digest tomorrow morning"
                : "email off"}
          </p>
        </div>
        <div className="flex shrink-0 items-center">
          <Button variant="ghost" size="icon-sm" aria-label={`Rename ${search.name}`} onClick={() => setRenaming(true)}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${search.name}`} onClick={() => setDeleting(true)}>
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="px-4 sm:px-5">
        <QueryChips query={query} />
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:p-5">
        <div className="bg-sunk rounded-[14px] p-3.5">
          <p className="text-muted-foreground text-[11.5px] font-semibold">Live matches</p>
          <p className="mt-1 text-[24px] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
            {formatCount(search.match_count)}
          </p>
          <Sparkline values={weekly} className="mt-2 h-9.5 w-full" label={`${twelveWeeks} new matches over 12 weeks`} />
          <p className="text-muted-foreground mt-1 text-[11px]">
            {twelveWeeks
              ? `${formatCount(twelveWeeks)} listed in 12 weeks · ${formatCount(thisWeek)} this week`
              : "None listed in 12 weeks"}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground mb-1 text-[11.5px] font-semibold">Newest matches</p>
          {search.newest.length ? (
            <div className="grid">
              {search.newest.map((match) => (
                <MatchRow key={match.public_ref} match={match} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground py-3 text-[13px]">
              No live profiles match yet. We&apos;ll count them here as they go live.
            </p>
          )}
        </div>
      </div>

      <div className="border-line-2 bg-sunk/50 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5">
        <AlertSwitch search={search} />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost" asChild>
            <Link href={href}>
              <SlidersHorizontal /> Edit filters
            </Link>
          </Button>
          <Button size="sm" variant={search.new_count ? "default" : "secondary"} onClick={open}>
            <Search /> {search.new_count ? "See new matches" : "Run search"}
          </Button>
        </div>
      </div>

      <NameDialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename saved search"
        description="Only the name changes. Filters and alerts stay as they are."
        initial={search.name}
        submitLabel="Rename"
        isPending={rename.isPending}
        onSubmit={(values) => rename.mutate(values)}
      />
      <ConfirmDialog
        isOpen={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${search.name}?`}
        description="You'll stop getting email alerts for it."
        confirmLabel="Delete"
        confirmVariant="destructive"
        icon={Trash2}
        tone="danger"
        onConfirm={() => remove.mutate()}
        isLoading={remove.isPending}
      />
    </Card>
  );
};

const HowAlertsWork = function () {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Info className="text-primary" /> How alerts work
          </>
        }
      />
      <ul className="text-ink-2 [&_li]:before:bg-brand-500 mt-3 grid gap-2.5 text-[13px] [&_li]:flex [&_li]:gap-2.5 [&_li]:before:mt-[7px] [&_li]:before:size-1.5 [&_li]:before:shrink-0 [&_li]:before:rounded-full">
        <li>Every profile is reviewed by Prosperis before it goes live, so a match is ready to unlock.</li>
        <li>New matches count up here as profiles go live, and clear when you open the search.</li>
        <li>With the morning email on, you get one digest a day, only when something new matches.</li>
        <li>Matches stay anonymous until someone on your team unlocks them.</li>
        <li>Saved searches are yours alone; shortlists are shared with your team.</li>
      </ul>
    </Card>
  );
};

const EditTip = function () {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <SlidersHorizontal className="text-primary" /> Changing the filters
          </>
        }
      />
      <p className="text-ink-2 mt-2 text-[13px]">
        Choose <b>Edit filters</b>, adjust the search, then <b>Update</b> to keep the same name and alerts, or{" "}
        <b>Save as new</b> to keep both.
      </p>
    </Card>
  );
};

export const SavedSearches = function () {
  const [show, setShow] = useState<Show>("ALL");
  const { data } = useGetData<APIResponse<SavedSearch[]>>({ url: API_ENDPOINTS.client.savedSearches, staleTime: 0 });
  const searches = data?.data;
  const withNew = searches?.filter((search) => search.new_count > 0) ?? [];
  const alerting = searches?.filter((search) => search.alerts_enabled) ?? [];
  const shown = show === "NEW" ? withNew : show === "ALERTS" ? alerting : (searches ?? []);
  const newTotal = withNew.reduce((sum, search) => sum + search.new_count, 0);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Saved searches"
        description="Yours alone. We count new matches as profiles go live, and email you a digest each morning."
      >
        <Button asChild>
          <Link href="/dashboard/search">
            <Search /> New search
          </Link>
        </Button>
      </PageHeader>
      {!searches ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-28 rounded-[18px]" />
            ))}
          </div>
          <div className={DETAIL_GRID}>
            <div className={COLUMN}>
              {Array.from({ length: 2 }, (_, index) => (
                <Skeleton key={index} className="h-72 rounded-[18px]" />
              ))}
            </div>
            <Skeleton className="h-64 rounded-[18px]" />
          </div>
        </div>
      ) : searches.length === 0 ? (
        <EmptyState
          art={<SavedSearchArt className="h-24 w-32" />}
          title="No saved searches yet"
          description="Run a search with the filters you need, then choose “Save search”. We'll tell you when someone new matches."
          action={
            <Button asChild>
              <Link href="/dashboard/search">Search talent</Link>
            </Button>
          }
        />
      ) : (
        <>
          <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard label="Saved searches" icon={Search} value={searches.length} />
            <StatCard
              label="New since you looked"
              icon={Sparkles}
              tone="violet"
              value={newTotal}
              footer={`Across ${withNew.length} search${withNew.length === 1 ? "" : "es"}`}
            />
            <StatCard
              label="Morning email on"
              icon={BellRing}
              tone="amber"
              value={alerting.length}
              className="max-lg:col-span-2"
              footer={`of ${searches.length} saved`}
            />
          </Stagger>
          <div className={DETAIL_GRID}>
            <div className={COLUMN}>
              <AppTabs<Show>
                tabs={[
                  { value: "ALL", label: "All", count: searches.length },
                  { value: "NEW", label: "New matches", count: withNew.length },
                  { value: "ALERTS", label: "Email on", count: alerting.length },
                ]}
                value={show}
                onValueChange={setShow}
              />
              {shown.length ? (
                <Stagger step={0.05} className={COLUMN}>
                  {shown.map((search) => (
                    <StaggerItem key={search.id}>
                      <SearchCard search={search} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState
                  icon={show === "NEW" ? Sparkles : Bell}
                  title={show === "NEW" ? "Nothing new since you looked" : "No searches email you"}
                  description={
                    show === "NEW"
                      ? "We'll count new matches here as profiles go live."
                      : "Turn on the morning email on a search to get a digest when something new matches."
                  }
                />
              )}
            </div>
            <div className={COLUMN}>
              <HowAlertsWork />
              <EditTip />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
