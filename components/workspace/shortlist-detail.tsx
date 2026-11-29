"use client";

import { ArrowLeft, ArrowRight, Pencil, UserX, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { PoolResultCard } from "@/components/pool/pool-result-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { initialsOf } from "@/lib/messaging";
import type { ShortlistEntry, ShortlistPage } from "@/types/workspace";
import { ShortlistNameDialog } from "./shortlists-page";

const EntryCard = function ({ entry }: { entry: ShortlistEntry }) {
  if (entry.identity && entry.preview) {
    const name = entry.identity.name ?? entry.public_ref;
    return (
      <Link
        href={`/dashboard/unlocked/${entry.public_ref}`}
        className="hover:border-brand-600/40 flex h-full items-center gap-3.5 rounded-2xl border border-teal-200 bg-white p-5 transition-colors"
      >
        {entry.identity.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary url, not a static asset
          <img src={entry.identity.photo_url} alt="" className="size-11 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="bg-primary grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white">
            {initialsOf(name)}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <b className="truncate">{name}</b>
            {entry.status && entry.status !== "LIVE" && <StatusBadge status={entry.status} />}
          </span>
          <span className="text-muted-foreground block truncate text-sm">
            {entry.preview.headline ?? entry.preview.target_roles[0]}
          </span>
          <span className="text-muted-foreground block text-xs">{entry.public_ref} · Unlocked</span>
        </span>
        <ArrowRight className="text-faint size-4 shrink-0" />
      </Link>
    );
  }

  if (entry.preview) {
    return (
      <PoolResultCard candidate={{ ...entry.preview, match: null }} href={`/dashboard/search/${entry.public_ref}`} />
    );
  }

  return (
    <div className="bg-page text-muted-foreground flex h-full items-center gap-3 rounded-2xl border border-dashed p-5 text-sm">
      <UserX className="size-5 shrink-0" />
      <span>
        <b className="text-ink-2">{entry.public_ref}</b> is no longer in the pool. They may have paused, been hired or
        hidden their profile from your company.
      </span>
    </div>
  );
};

const Entry = function ({ shortlistId, entry }: { shortlistId: string; entry: ShortlistEntry }) {
  const [removing, setRemoving] = useState(false);
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.shortlistEntry(shortlistId, entry.public_ref),
    method: "delete",
    onSuccessMessage: "Removed from the shortlist",
    onSuccess: () => setRemoving(false),
  });

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-1.5">
      <EntryCard entry={entry} />
      <div className="text-muted-foreground flex items-center justify-between gap-2 px-1 text-xs">
        <span className="truncate">
          Added {formatDate(entry.added_at)}
          {entry.added_by ? ` by ${entry.added_by}` : ""}
        </span>
        <button
          type="button"
          onClick={() => setRemoving(true)}
          className="hover:text-foreground inline-flex shrink-0 items-center gap-1 font-semibold"
        >
          <X className="size-3.5" /> Remove
        </button>
      </div>
      <ConfirmDialog
        isOpen={removing}
        onOpenChange={setRemoving}
        title={`Remove ${entry.identity?.name ?? entry.public_ref}?`}
        description="They come off this shortlist for your whole team. You can add them back at any time."
        confirmLabel="Remove"
        icon={X}
        iconClassName="text-primary"
        onConfirm={() => remove.mutate()}
        isLoading={remove.isPending}
      />
    </div>
  );
};

export const ShortlistDetail = function ({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [renaming, setRenaming] = useState(false);
  const { data, error } = useGetData<ShortlistPage>({
    url: API_ENDPOINTS.client.shortlistPage(id, page),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit rounded-lg">
      <Link href="/dashboard/shortlists">
        <ArrowLeft /> Shortlists
      </Link>
    </Button>
  );

  if (error) {
    return (
      <div className="grid gap-4">
        {back}
        <EmptyState
          art={<ShortlistArt className="size-28" />}
          title="This shortlist isn't available"
          description={error.message}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4">
        {back}
        <Skeleton className="h-9 w-64" />
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-56 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const { shortlist } = data;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {back}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold tracking-tight">{shortlist.name}</h1>
          <p className="text-muted-foreground mt-1">
            {shortlist.count} candidate{shortlist.count === 1 ? "" : "s"}
            {shortlist.created_by ? ` · Started by ${shortlist.created_by}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => setRenaming(true)}>
            <Pencil /> Rename
          </Button>
          <Button asChild className="rounded-xl">
            <Link href="/dashboard/search">Find more</Link>
          </Button>
        </div>
      </div>

      {data.data.length === 0 ? (
        <EmptyState
          art={<ShortlistArt className="size-28" />}
          title="Nobody on this shortlist yet"
          description="Open a candidate from the search and choose “Add to shortlist”."
        />
      ) : (
        <Stagger
          key={page}
          step={0.04}
          className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4"
        >
          {data.data.map((entry) => (
            <StaggerItem key={entry.public_ref}>
              <Entry shortlistId={id} entry={entry} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-muted-foreground tabular-nums">
            Page {data.page} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <ShortlistNameDialog isOpen={renaming} onOpenChange={setRenaming} list={shortlist} />
    </div>
  );
};
