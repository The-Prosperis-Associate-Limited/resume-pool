"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, BellOff, BookmarkPlus, Search, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { SavedSearchArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { fromSavedQuery, poolApiParams, queryChips, type PoolQuery, writePoolQuery } from "@/lib/pool";
import { cn } from "@/lib/utils";
import { savedSearchNameSchema, type SavedSearchNameValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { SavedSearch } from "@/types/workspace";

export const SaveSearchButton = function ({ query }: { query: PoolQuery }) {
  const [open, setOpen] = useState(false);
  const chips = queryChips(query);
  const suggested =
    chips
      .map((chip) => chip.label.replace(/[“”]/g, ""))
      .join(", ")
      .slice(0, 60) || "All candidates";
  const { control, handleSubmit, formState } = useForm<SavedSearchNameValues>({
    resolver: zodResolver(savedSearchNameSchema),
    values: { name: suggested },
  });
  const save = useSubmitData<SavedSearchNameValues>({
    url: API_ENDPOINTS.client.savedSearches,
    getBody: (values) => ({ name: values.name, query: poolApiParams(query) }),
    onSuccessMessage: "Search saved. We'll email you new matches each morning.",
    onSuccess: () => setOpen(false),
  });

  return (
    <>
      <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setOpen(true)}>
        <BookmarkPlus /> Save search
      </Button>
      <AppDialog
        isOpen={open}
        onOpenChange={setOpen}
        title="Save this search"
        description="When new profiles that match go live, you'll get one email digest in the morning and a count here."
        isSubmitting={save.isPending}
        primaryAction={{ label: "Save search", form: "save-search", isLoading: save.isPending }}
      >
        <form
          id="save-search"
          onSubmit={handleSubmit((values) => save.mutate(values))}
          className="grid gap-3"
          noValidate
        >
          <FormInput<SavedSearchNameValues>
            control={control}
            errors={formState.errors}
            name="name"
            label="Name"
            maxLength={60}
          />
          {!!chips.length && (
            <div className="flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <span
                  key={chip.key}
                  className="bg-page text-ink-2 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                >
                  {chip.label}
                </span>
              ))}
            </div>
          )}
        </form>
      </AppDialog>
    </>
  );
};

const AlertToggle = function ({ search }: { search: SavedSearch }) {
  const toggle = useSubmitData<void>({
    url: API_ENDPOINTS.client.savedSearch(search.id),
    method: "patch",
    getBody: () => ({ alerts_enabled: !search.alerts_enabled }),
    onSuccessMessage: search.alerts_enabled ? "Email alerts off" : "Email alerts on",
  });

  return (
    <button
      type="button"
      role="switch"
      aria-checked={search.alerts_enabled}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
      className="text-ink-2 inline-flex items-center gap-2 text-xs font-semibold disabled:opacity-60"
    >
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors",
          search.alerts_enabled ? "bg-primary" : "bg-slate-300",
        )}
      >
        <motion.span
          layout
          transition={SPRING}
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-white shadow-sm",
            search.alerts_enabled ? "right-0.5" : "left-0.5",
          )}
        />
      </span>
      {search.alerts_enabled ? <Bell className="size-3.5" /> : <BellOff className="size-3.5" />}
      Daily email
    </button>
  );
};

const SearchCard = function ({ search }: { search: SavedSearch }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const query = fromSavedQuery(search.query);
  const chips = queryChips(query);
  const href = `/dashboard/search${writePoolQuery(query) ? `?${writePoolQuery(query)}` : ""}`;

  const seen = useSubmitData<void>({ url: API_ENDPOINTS.client.savedSearchSeen(search.id), silent: true });
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.savedSearch(search.id),
    method: "delete",
    onSuccessMessage: "Saved search deleted",
    onSuccess: () => setDeleting(false),
  });

  const open = () => {
    if (search.new_count) seen.mutate();
    router.push(href);
  };

  return (
    <div className="flex h-full flex-col gap-3 rounded-2xl border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold">{search.name}</p>
          <p className="text-muted-foreground text-xs">Saved {formatDate(search.created_at)}</p>
        </div>
        {search.new_count > 0 && (
          <motion.span
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING}
            className="bg-brand-50 text-brand-700 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold"
          >
            {search.new_count} new
          </motion.span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chips.length ? (
          chips.map((chip) => (
            <span key={chip.key} className="bg-page text-ink-2 rounded-full border px-2.5 py-0.5 text-xs font-medium">
              {chip.label}
            </span>
          ))
        ) : (
          <span className="text-muted-foreground text-xs">Every live profile</span>
        )}
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-3">
        <AlertToggle search={search} />
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${search.name}`} onClick={() => setDeleting(true)}>
            <Trash2 />
          </Button>
          <Button size="sm" className="rounded-lg" onClick={open}>
            <Search /> {search.new_count ? "See new matches" : "Run search"}
          </Button>
        </div>
      </div>
      <ConfirmDialog
        isOpen={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${search.name}?`}
        description="You'll stop getting email alerts for it."
        confirmLabel="Delete"
        confirmVariant="destructive"
        icon={Trash2}
        iconClassName="text-destructive"
        onConfirm={() => remove.mutate()}
        isLoading={remove.isPending}
      />
    </div>
  );
};

export const SavedSearches = function () {
  const { data } = useGetData<APIResponse<SavedSearch[]>>({ url: API_ENDPOINTS.client.savedSearches, staleTime: 0 });
  const searches = data?.data;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Saved searches</h1>
        <p className="text-muted-foreground mt-1">
          Yours alone. We count new matches as profiles go live, and email you a digest each morning.
        </p>
      </div>
      {!searches ? (
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : searches.length === 0 ? (
        <EmptyState
          art={<SavedSearchArt className="size-28" />}
          title="No saved searches yet"
          description="Run a search with the filters you need, then choose “Save search”. We'll tell you when someone new matches."
          action={
            <Button asChild className="rounded-xl">
              <Link href="/dashboard/search">Search talent</Link>
            </Button>
          }
        />
      ) : (
        <Stagger
          step={0.05}
          className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4"
        >
          {searches.map((search) => (
            <StaggerItem key={search.id}>
              <SearchCard search={search} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  );
};
