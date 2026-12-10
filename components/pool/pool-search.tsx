"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { PoolSearchArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppSheet } from "@/components/shared/app-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SaveSearchButton } from "@/components/workspace/saved-searches";
import api from "@/lib/api";
import { errorMessage } from "@/lib/handle-errors";
import { SPRING } from "@/lib/motion";
import {
  EMPTY_QUERY,
  PAGE_SIZE,
  type PoolQuery,
  poolApiUrl,
  queryChips,
  readPoolQuery,
  SORT_LABELS,
  writePoolQuery,
} from "@/lib/pool";
import type { PoolSearchResponse, PoolSort } from "@/types/pool";
import { PoolFilters } from "./pool-filters";
import { PoolResultCard } from "./pool-result-card";

export const PoolSearch = function () {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = useMemo(() => readPoolQuery(new URLSearchParams(params.toString())), [params]);
  const [keywords, setKeywords] = useState(query.q);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const update = (next: Partial<PoolQuery>) => {
    const merged = { ...query, ...next };
    if (next.q !== undefined) setKeywords(next.q);
    const search = writePoolQuery(merged);
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  const results = useInfiniteQuery({
    queryKey: ["pool", poolApiUrl(query, 1)],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => (await api.get<PoolSearchResponse>(poolApiUrl(query, pageParam))).data,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    staleTime: 30_000,
  });

  const first = results.data?.pages[0];
  const candidates = results.data?.pages.flatMap((page) => page.data) ?? [];
  const chips = queryChips(query);
  const ranked = !!query.q.trim();
  const sort: PoolSort = first?.sort ?? (ranked ? "match" : "newest");
  const here = params.toString();
  const hrefFor = (ref: string) => `${pathname}/${ref}${here ? `?${here}` : ""}`;

  const filters = <PoolFilters key={query.location} query={query} facets={first?.facets} onChange={update} />;

  return (
    <div className="grid gap-5">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          update({ q: keywords });
        }}
        className="shadow-card focus-within:border-brand-600 focus-within:ring-brand-600/15 flex gap-2 rounded-[18px] border bg-white p-2 transition-[border-color,box-shadow] focus-within:ring-4"
      >
        <label className="flex h-11.5 min-w-0 flex-1 items-center gap-2.5 px-3">
          <Search className="text-faint size-4.5 shrink-0" />
          <input
            value={keywords}
            onChange={(event) => setKeywords(event.target.value)}
            placeholder="Search roles, skills or keywords"
            aria-label="Search roles, skills or keywords"
            maxLength={100}
            className="placeholder:text-faint min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
          {keywords && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => update({ q: "" })}
              className="text-faint hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <Button type="submit" size="lg" className="h-11.5 rounded-[12px]">
          Search
        </Button>
      </form>

      <div className="grid items-start gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden overflow-hidden rounded-[18px] border bg-white shadow-sm xl:sticky xl:top-24 xl:block">
          {filters}
        </aside>

        <section className="min-w-0">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm" aria-live="polite">
              {first ? (
                <>
                  <b className="tabular-nums">{first.total}</b> candidate{first.total === 1 ? "" : "s"}{" "}
                  <span className="text-muted-foreground">{chips.length ? "match your filters" : "in the pool"}</span>
                </>
              ) : (
                <span className="text-muted-foreground">Searching…</span>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {pathname.startsWith("/dashboard") && <SaveSearchButton query={query} />}
              <Button variant="outline" size="sm" className="xl:hidden" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal /> Filters{chips.length ? ` (${chips.length})` : ""}
              </Button>
              <label className="text-muted-foreground flex items-center gap-2 text-sm">
                Sort
                <select
                  value={sort}
                  onChange={(event) => update({ sort: event.target.value as PoolSort })}
                  className="text-foreground focus-visible:border-brand-600 h-8 rounded-[9px] border bg-white px-2 text-[13px] font-semibold outline-none"
                >
                  {(Object.keys(SORT_LABELS) as PoolSort[])
                    .filter((key) => key !== "match" || ranked)
                    .map((key) => (
                      <option key={key} value={key}>
                        {SORT_LABELS[key]}
                      </option>
                    ))}
                </select>
              </label>
            </div>
          </div>

          {!!chips.length && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              <AnimatePresence initial={false}>
                {chips.map((chip) => (
                  <motion.button
                    key={chip.key}
                    layout
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={SPRING}
                    type="button"
                    onClick={() => update(chip.clear)}
                    aria-label={`Remove filter ${chip.label}`}
                    className="border-brand-200 bg-brand-50 text-brand-700 inline-flex h-7 items-center gap-1.5 rounded-full border px-2.75 text-xs font-semibold"
                  >
                    {chip.label} <X className="size-3" />
                  </motion.button>
                ))}
              </AnimatePresence>
              <button
                type="button"
                onClick={() => update({ ...EMPTY_QUERY })}
                className="text-primary px-1 text-xs font-semibold"
              >
                Clear all
              </button>
            </div>
          )}

          {results.isError ? (
            <div className="rounded-[18px] border bg-white p-8 text-center text-sm">
              <p className="font-semibold">The search couldn&apos;t load.</p>
              <p className="text-muted-foreground mt-1">{errorMessage(results.error as Error)}</p>
              <Button variant="outline" className="mt-4" onClick={() => results.refetch()}>
                Try again
              </Button>
            </div>
          ) : !first ? (
            <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-64 rounded-[18px]" />
              ))}
            </div>
          ) : candidates.length === 0 ? (
            <div className="grid justify-items-center gap-3 rounded-[18px] border border-dashed border-slate-300/80 bg-white px-6 py-14 text-center">
              <PoolSearchArt className="size-28" />
              <p className="text-lg font-bold">No one matches all of that</p>
              <p className="text-muted-foreground max-w-sm text-sm">
                Try fewer filters or a broader keyword. New profiles join the pool every day after review.
              </p>
              {!!chips.length && (
                <Button variant="outline" className="mt-2" onClick={() => update({ ...EMPTY_QUERY })}>
                  Clear all filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <Stagger
                key={poolApiUrl(query, 1)}
                step={0.04}
                className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4"
              >
                {candidates.map((candidate) => (
                  <StaggerItem key={candidate.public_ref}>
                    <PoolResultCard candidate={candidate} href={hrefFor(candidate.public_ref)} />
                  </StaggerItem>
                ))}
              </Stagger>
              {results.hasNextPage && (
                <div className="mt-6 flex justify-center">
                  <Button
                    variant="outline"
                    isLoading={results.isFetchingNextPage}
                    onClick={() => results.fetchNextPage()}
                  >
                    Load {Math.min(PAGE_SIZE, first.total - candidates.length)} more
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <AppSheet isOpen={filtersOpen} onOpenChange={setFiltersOpen} title="Filters" side="right" width="320px">
        {filters}
      </AppSheet>
    </div>
  );
};
