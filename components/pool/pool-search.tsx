"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { PoolSearchArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppSheet } from "@/components/shared/app-sheet";
import { AppTabs } from "@/components/shared/app-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SaveSearchButton } from "@/components/workspace/saved-searches";
import { useMediaQuery } from "@/hooks/use-media-query";
import api from "@/lib/api";
import { formatCount } from "@/lib/dashboard";
import { errorMessage } from "@/lib/handle-errors";
import { SPRING } from "@/lib/motion";
import {
  EMPTY_QUERY,
  PAGE_SIZE,
  type PoolQuery,
  poolApiUrl,
  poolQueryKey,
  queryChips,
  readPoolQuery,
  writePoolQuery,
} from "@/lib/pool";
import type { PoolSearchResponse, PoolSort } from "@/types/pool";
import { PoolFilters } from "./pool-filters";
import { PoolInsights } from "./pool-insights";
import { PoolResultCard } from "./pool-result-card";
import { PreviewPane } from "./preview-pane";

const SORTS: { value: PoolSort; label: string }[] = [
  { value: "match", label: "Best match" },
  { value: "newest", label: "Newest" },
  { value: "experience", label: "Experience" },
];

const SORT_WORDS: Record<PoolSort, string> = {
  match: "sorted by best match",
  newest: "newest first",
  experience: "most experienced first",
};

export const PoolSearch = function () {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = useMemo(() => readPoolQuery(new URLSearchParams(params.toString())), [params]);
  const [keywords, setKeywords] = useState(query.q);
  const [place, setPlace] = useState(query.location);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const paneShown = useMediaQuery("(min-width: 1024px)");
  const inWorkspace = pathname.startsWith("/dashboard");
  const savedId = inWorkspace ? params.get("saved") : null;

  const update = (next: Partial<PoolQuery>) => {
    const merged = { ...query, ...next };
    if (next.q !== undefined) setKeywords(next.q);
    if (next.location !== undefined) setPlace(next.location);
    const nextParams = new URLSearchParams(writePoolQuery(merged));
    if (savedId) nextParams.set("saved", savedId);
    const search = nextParams.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  const results = useInfiniteQuery({
    queryKey: poolQueryKey(query),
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
  const selected = candidates.find((candidate) => candidate.public_ref === picked) ?? candidates[0];

  const filters = (locationInputClassName: string) => (
    <PoolFilters
      key={query.location}
      query={query}
      facets={first?.facets}
      onChange={update}
      locationInputClassName={locationInputClassName}
    />
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          update({ q: keywords, location: place });
        }}
        className="shadow-card focus-within:border-brand-600 focus-within:ring-brand-600/15 flex items-center gap-2 rounded-[18px] border bg-white p-2 transition-[border-color,box-shadow] focus-within:ring-4"
      >
        <label className="flex h-11.5 min-w-0 flex-1 items-center gap-2.5 px-3">
          <Search className="text-subtle size-4.5 shrink-0" />
          <input
            value={keywords}
            onChange={(event) => setKeywords(event.target.value)}
            placeholder="Search roles, skills or keywords"
            aria-label="Search roles, skills or keywords"
            maxLength={100}
            className="placeholder:text-subtle min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
          {keywords && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => update({ q: "" })}
              className="text-subtle hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <span aria-hidden className="bg-border hidden h-7 w-px md:block" />
        <label className="hidden h-11.5 w-50 shrink items-center gap-2.5 px-3 md:flex">
          <MapPin className="text-subtle size-4.5 shrink-0" />
          <input
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            placeholder="State or city"
            aria-label="Location"
            maxLength={60}
            className="placeholder:text-subtle min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
        </label>
        <Button type="submit" size="lg" className="h-11.5">
          <Search className="sm:hidden" />
          <span className="max-sm:sr-only">Search</span>
        </Button>
      </form>

      {!!chips.length && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted-foreground mr-0.5 text-xs font-semibold">Filters:</span>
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

      {!results.isError && (
        <PoolInsights total={first?.total} insights={first?.insights} facets={first?.facets} salary={query.salary} />
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4.5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[230px_minmax(0,1fr)_340px] 2xl:grid-cols-[250px_minmax(0,1fr)_400px]">
        <aside className="hidden overflow-hidden rounded-[18px] border bg-white shadow-sm xl:sticky xl:top-24 xl:block">
          {filters("hidden")}
        </aside>

        <section className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-sm" aria-live="polite">
              {first ? (
                <>
                  <b className="tabular-nums">
                    {formatCount(first.total)} candidate{first.total === 1 ? "" : "s"}
                  </b>{" "}
                  <span className="text-muted-foreground">· {SORT_WORDS[sort]}</span>
                </>
              ) : (
                <span className="text-muted-foreground">Searching…</span>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {inWorkspace && <SaveSearchButton query={query} savedId={savedId} />}
              <Button variant="outline" size="sm" className="xl:hidden" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal /> Filters{chips.length ? ` (${chips.length})` : ""}
              </Button>
              <AppTabs
                tabs={SORTS.filter((entry) => entry.value !== "match" || ranked)}
                value={sort}
                onValueChange={(value) => update({ sort: value })}
              />
            </div>
          </div>

          {results.isError ? (
            <div className="rounded-[18px] border bg-white p-8 text-center text-sm">
              <p className="font-semibold">The search couldn&apos;t load.</p>
              <p className="text-muted-foreground mt-1">{errorMessage(results.error as Error)}</p>
              <Button variant="outline" className="mt-4" onClick={() => results.refetch()}>
                Try again
              </Button>
            </div>
          ) : !first ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-44 rounded-[18px]" />
              ))}
            </div>
          ) : candidates.length === 0 ? (
            <EmptyState
              art={<PoolSearchArt className="size-28" />}
              title="No one matches all of that"
              description="Try fewer filters or a broader keyword. New profiles join the pool every day after review."
              action={
                !!chips.length && (
                  <Button variant="outline" onClick={() => update({ ...EMPTY_QUERY })}>
                    Clear all filters
                  </Button>
                )
              }
            />
          ) : (
            <>
              <Stagger key={poolApiUrl(query, 1)} step={0.04} className="grid grid-cols-[minmax(0,1fr)] gap-3">
                {candidates.map((candidate) => (
                  <StaggerItem key={candidate.public_ref}>
                    <PoolResultCard
                      candidate={candidate}
                      href={hrefFor(candidate.public_ref)}
                      selected={paneShown && candidate.public_ref === selected?.public_ref}
                      onSelect={paneShown ? () => setPicked(candidate.public_ref) : undefined}
                      onUnlocked={() => setPicked(candidate.public_ref)}
                    />
                  </StaggerItem>
                ))}
              </Stagger>
              {results.hasNextPage && (
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  isLoading={results.isFetchingNextPage}
                  onClick={() => results.fetchNextPage()}
                >
                  Load {Math.min(PAGE_SIZE, first.total - candidates.length)} more candidates
                </Button>
              )}
            </>
          )}
        </section>

        {paneShown && selected && (
          <PreviewPane candidate={selected} href={hrefFor(selected.public_ref)} onUnlocked={() => undefined} />
        )}
      </div>

      <AppSheet isOpen={filtersOpen} onOpenChange={setFiltersOpen} title="Filters" side="right" width="320px">
        {filters("md:hidden")}
      </AppSheet>
    </div>
  );
};
