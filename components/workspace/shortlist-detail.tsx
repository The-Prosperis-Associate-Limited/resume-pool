"use client";

import { Pencil, Search, UserX, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CvTopBar } from "@/components/pool/cv-parts";
import { PoolResultCard } from "@/components/pool/pool-result-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { ShortlistEntry, ShortlistPage } from "@/types/workspace";
import { ShortlistNameDialog } from "./shortlists-page";

const Entry = function ({ shortlistId, entry }: { shortlistId: string; entry: ShortlistEntry }) {
  const [removing, setRemoving] = useState(false);
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.shortlistEntry(shortlistId, entry.public_ref),
    method: "delete",
    onSuccessMessage: "Removed from the shortlist",
    onSuccess: () => setRemoving(false),
  });
  const name = entry.identity?.name ?? entry.public_ref;

  const footer = (
    <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
      <span className="truncate">
        Added {formatDate(entry.added_at)}
        {entry.added_by ? ` by ${entry.added_by}` : ""}
      </span>
      <Button variant="ghost" size="xs" className="text-muted-foreground shrink-0" onClick={() => setRemoving(true)}>
        <X /> Remove
      </Button>
    </div>
  );

  return (
    <>
      {entry.preview ? (
        <PoolResultCard
          candidate={{ ...entry.preview, unlocked: entry.unlocked, match: null, identity: entry.identity }}
          href={entry.unlocked ? `/dashboard/unlocked/${entry.public_ref}` : `/dashboard/search/${entry.public_ref}`}
          footer={footer}
        />
      ) : (
        <div className="bg-page rounded-[18px] border border-dashed px-4.5 py-4">
          <div className="text-muted-foreground flex items-start gap-3 text-[13px]">
            <span className="grid size-9.5 shrink-0 place-items-center rounded-[12px] border border-dashed bg-white">
              <UserX className="size-4" />
            </span>
            <p>
              <b className="text-ink-2">{entry.public_ref}</b> is no longer in the pool. They may have paused, been
              hired or hidden their profile from your company.
            </p>
          </div>
          <div className="border-line-2 -mx-4.5 mt-3.5 -mb-4 border-t px-4.5 py-2.5">{footer}</div>
        </div>
      )}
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
    </>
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
      <div className="mx-auto grid w-full max-w-4xl grid-cols-[minmax(0,1fr)] gap-5">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-9 w-64" />
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-40 rounded-[18px]" />
        ))}
      </div>
    );
  }

  const { shortlist } = data;
  const unlocked = shortlist.unlocked ?? data.data.filter((entry) => entry.unlocked).length;

  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-[minmax(0,1fr)] gap-5">
      <CvTopBar back={back} current={shortlist.name} />
      <PageHeader
        title={<span className="line-clamp-2 break-words">{shortlist.name}</span>}
        description={
          <>
            {shortlist.count} candidate{shortlist.count === 1 ? "" : "s"}
            {data.totalPages === 1 && ` · ${unlocked} unlocked`}
            {shortlist.created_by ? ` · started by ${shortlist.created_by}` : ""} · updated{" "}
            {formatDate(shortlist.updated_at)}
          </>
        }
      >
        <Button variant="secondary" onClick={() => setRenaming(true)}>
          <Pencil /> Rename
        </Button>
        <Button asChild>
          <Link href="/dashboard/search">
            <Search /> Find more
          </Link>
        </Button>
      </PageHeader>

      {data.data.length === 0 ? (
        <EmptyState
          art={<ShortlistArt className="h-24 w-32" />}
          title="Nobody on this shortlist yet"
          description="Open a candidate from the search and choose Shortlist. Everyone on your team sees the same list."
          action={
            <Button asChild>
              <Link href="/dashboard/search">Search talent</Link>
            </Button>
          }
        />
      ) : (
        <Stagger key={page} step={0.04} className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {data.data.map((entry) => (
            <StaggerItem key={entry.public_ref}>
              <Entry shortlistId={id} entry={entry} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        noun="candidate"
        onPageChange={setPage}
      />

      <ShortlistNameDialog isOpen={renaming} onOpenChange={setRenaming} list={shortlist} />
    </div>
  );
};
