"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { UnlockedListItem } from "@/types/billing";
import type { PaginatedResponse } from "@/types/response";

const PAGE = 20;

export const UnlockedList = function () {
  const [query, setQuery] = useState("");
  const [applied, setApplied] = useState("");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), limit: String(PAGE), ...(applied && { q: applied }) });
  const { data } = useGetData<PaginatedResponse<UnlockedListItem>>({
    url: `${API_ENDPOINTS.client.unlocked}?${params}`,
    staleTime: 0,
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Unlocked CVs</h1>
          <p className="text-muted-foreground mt-1">
            Every CV your company has unlocked. Reopening one never uses an unlock.
          </p>
        </div>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setApplied(query.trim());
          }}
          className="focus-within:border-primary flex h-10 w-full items-center gap-2 rounded-xl border bg-white px-3 sm:w-72"
        >
          <Search className="text-faint size-4" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, role or RP reference"
            aria-label="Search unlocked CVs"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </form>
      </div>

      {!data ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : data.data.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-2xl border bg-white px-6 py-14 text-center">
          <UnlockedCvArt className="size-28" />
          <p className="text-lg font-bold">{applied ? "No unlocked CV matches that" : "No CVs unlocked yet"}</p>
          <p className="text-muted-foreground max-w-sm text-sm">
            {applied
              ? "Try a name, a role or an RP reference."
              : "Find someone in the pool and unlock their CV to see it here."}
          </p>
          {!applied && (
            <Button asChild className="mt-2 rounded-xl">
              <Link href="/dashboard/search">Search talent</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <Stagger key={`${applied}-${page}`} step={0.04} className="grid grid-cols-[minmax(0,1fr)] gap-3">
            {data.data.map((entry) => (
              <StaggerItem key={entry.public_ref}>
                <Link
                  href={`/dashboard/unlocked/${entry.public_ref}`}
                  className="hover:border-brand-600/40 flex items-center gap-4 rounded-2xl border bg-white p-4 transition-colors"
                >
                  {entry.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary url, not a static asset
                    <img src={entry.photo_url} alt="" className="size-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="bg-primary grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white">
                      {entry.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <b className="truncate">{entry.name}</b>
                      {entry.status !== "LIVE" && <StatusBadge status={entry.status} />}
                    </p>
                    <p className="text-muted-foreground truncate text-sm">
                      {entry.headline} · {entry.location}
                    </p>
                  </div>
                  <div className="hidden text-right text-xs sm:block">
                    <p className="font-semibold">Unlocked {formatDate(entry.unlocked_at)}</p>
                    <p className="text-muted-foreground">
                      {entry.public_ref}
                      {entry.unlocked_by ? ` · by ${entry.unlocked_by}` : ""}
                    </p>
                  </div>
                  <ArrowRight className="text-faint size-4 shrink-0" />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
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
        </>
      )}
    </div>
  );
};
