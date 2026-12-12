"use client";

import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppTabs } from "@/components/shared/app-tabs";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useReviewSummary } from "@/hooks/use-review-summary";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { ageBadge, formatWait, KIND_TONE, REVIEW_KIND_LABELS } from "@/lib/review";
import { cn } from "@/lib/utils";
import type { ReviewQueueItem } from "@/types/admin";
import type { PaginatedResponse } from "@/types/response";

type QueueFilter = "ALL" | "NEW" | "RESUBMISSION" | "CHANGED";

const FILTERS: { value: QueueFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "NEW", label: "New" },
  { value: "RESUBMISSION", label: "Resubmit" },
  { value: "CHANGED", label: "Changed" },
];

const queueUrl = (kind: QueueFilter, search: string) => {
  const params = new URLSearchParams({ page: "1", limit: "50" });
  if (kind !== "ALL") params.set("kind", kind);
  if (search) params.set("search", search);
  return `${API_ENDPOINTS.admin.reviews}?${params}`;
};

interface QueueState {
  items: ReviewQueueItem[] | undefined;
  isFetching: boolean;
  kind: QueueFilter;
  setKind: (kind: QueueFilter) => void;
  typed: string;
  setTyped: (value: string) => void;
  searching: boolean;
  neighbour: (profileId: string, step: 1 | -1) => ReviewQueueItem | undefined;
  afterDecision: (profileId: string) => string;
  markDecided: (reviewId: string) => void;
}

const QueueContext = createContext<QueueState | null>(null);

export const useReviewQueue = function () {
  const queue = useContext(QueueContext);
  if (!queue) throw new Error("useReviewQueue needs a ReviewQueueProvider");
  return queue;
};

export const ReviewQueueProvider = function ({ children }: { children: React.ReactNode }) {
  const [kind, setKind] = useState<QueueFilter>("ALL");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [decided, setDecided] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const { data, isFetching } = useGetData<PaginatedResponse<ReviewQueueItem>>({
    url: queueUrl(kind, search),
    staleTime: 15 * 1000,
    keepPrevious: true,
  });
  const items = useMemo(() => data?.data?.filter((item) => !decided.includes(item.review_id)), [data, decided]);

  const neighbour = (profileId: string, step: 1 | -1) => {
    if (!items) return undefined;
    const at = items.findIndex((item) => item.profile_id === profileId);
    return at === -1 ? items[0] : items[at + step];
  };

  const afterDecision = (profileId: string) => {
    const next = neighbour(profileId, 1) ?? neighbour(profileId, -1);
    return next && next.profile_id !== profileId ? `/admin/reviews/${next.profile_id}` : "/admin/reviews";
  };

  return (
    <QueueContext.Provider
      value={{
        items,
        isFetching,
        kind,
        setKind,
        typed,
        setTyped,
        searching: !!search || kind !== "ALL",
        neighbour,
        afterDecision,
        markDecided: (reviewId) => setDecided((current) => [...current, reviewId]),
      }}
    >
      {children}
    </QueueContext.Provider>
  );
};

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && !!target.closest("input, textarea, select, [contenteditable], [role=dialog]");

export const ReviewQueue = function () {
  const { profileId } = useParams<{ profileId?: string }>();
  const router = useRouter();
  const summary = useReviewSummary();
  const { items, isFetching, kind, setKind, typed, setTyped, searching, neighbour } = useReviewQueue();
  const current = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!profileId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
      const key = event.key.toLowerCase();
      if (key !== "j" && key !== "k") return;
      const next = neighbour(profileId, key === "j" ? 1 : -1);
      if (next) {
        event.preventDefault();
        router.push(`/admin/reviews/${next.profile_id}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profileId, neighbour, router]);

  useEffect(() => {
    current.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [profileId, items]);

  return (
    <section
      aria-label="Waiting for review"
      className="flex min-w-0 flex-col border-b xl:min-h-0 xl:border-r xl:border-b-0"
    >
      <div className="border-line-2 border-b px-3.5 pt-3.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-sm font-bold">
            <span className="tabular-nums">{summary?.waiting ?? "–"}</span> waiting
          </h1>
          <span className="text-muted-foreground hidden items-center gap-1 text-xs xl:flex">
            <Kbd>J</Kbd>
            <Kbd>K</Kbd> to move
          </span>
        </div>
        {summary && (
          <p className="text-muted-foreground mt-1 text-xs">
            Oldest first · target {summary.target_hours}h
            {summary.median_hours_today !== null && ` · median wait today ${summary.median_hours_today}h`}
          </p>
        )}
        {summary && (summary.over_target > 0 || summary.over_24h > 0) && (
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11.5px] font-bold">
            {summary.over_target > 0 && (
              <span className="bg-danger-50 text-destructive rounded-full px-2 py-0.5">
                {summary.over_target} over {summary.target_hours}h
              </span>
            )}
            {summary.over_24h > 0 && summary.target_hours !== 24 && (
              <span className="bg-warn-50 text-warn rounded-full px-2 py-0.5">{summary.over_24h} over 24h</span>
            )}
          </div>
        )}
        <label className="bg-page focus-within:border-primary mt-2.5 flex h-9 items-center gap-2 rounded-[10px] border px-2.5">
          <Search className="text-muted-foreground size-3.5" />
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Name, email or RP reference"
            aria-label="Search the queue"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none"
          />
        </label>
        <AppTabs tabs={FILTERS} value={kind} onValueChange={setKind} fill className="mt-2.5" listClassName="w-full" />
      </div>

      <div className={cn("min-h-0 flex-1 transition-opacity xl:overflow-y-auto", isFetching && items && "opacity-60")}>
        {!items ? (
          <div className="flex gap-2 p-3 xl:grid xl:grid-cols-[minmax(0,1fr)]">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-60 shrink-0 rounded-[13px] xl:w-auto" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-muted-foreground p-6 text-center text-sm">
            {searching ? "Nothing in the queue matches." : "The queue is clear."}
          </p>
        ) : (
          <ul className="flex snap-x snap-mandatory gap-1 overflow-x-auto p-2 max-xl:px-3.5 max-xl:pb-3.5 xl:grid xl:grid-cols-[minmax(0,1fr)] xl:overflow-visible">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const on = item.profile_id === profileId;
                return (
                  <motion.li
                    key={item.review_id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={SPRING}
                    className="relative w-62 shrink-0 snap-start xl:w-auto"
                  >
                    {on && (
                      <motion.span
                        layoutId="review-queue-on"
                        transition={SPRING}
                        className="bg-brand-50 border-brand-200 absolute inset-0 rounded-[13px] border xl:before:absolute xl:before:inset-y-3 xl:before:-left-2 xl:before:w-0.75 xl:before:rounded-r-[3px] xl:before:bg-(--primary)"
                      />
                    )}
                    <Link
                      ref={on ? current : undefined}
                      href={`/admin/reviews/${item.profile_id}`}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "relative flex items-center gap-2.5 rounded-[13px] border border-transparent p-2.5 transition-colors",
                        !on && "hover:bg-page max-xl:border-border",
                      )}
                    >
                      <InitialsAvatar name={item.name || item.public_ref} src={item.photo_url} size="sm" round />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-bold">{item.name || item.public_ref}</span>
                        <span className="text-muted-foreground block truncate text-xs">
                          {item.headline ?? "No headline yet"}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] font-bold">
                          <span className={KIND_TONE[item.kind]}>{REVIEW_KIND_LABELS[item.kind]}</span>
                          {item.likely_driver && <span className="text-warn">· Likely driver</span>}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                          ageBadge(item.waiting_hours),
                        )}
                      >
                        {formatWait(item.waiting_hours)}
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </section>
  );
};

export const Kbd = function ({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "rounded-[5px] border bg-white px-1.5 py-px text-[10.5px] font-bold shadow-[0_1px_0_var(--border)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
};
