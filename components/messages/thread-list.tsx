"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Ban, Lock, Search, X } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import api from "@/lib/api";
import { inboxTime, type MessagingSurface } from "@/lib/messaging";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AnyThread, UnreadCount } from "@/types/messaging";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { ThreadAvatar } from "./thread-avatar";

type Show = "ALL" | "UNREAD";

interface Props {
  surface: MessagingSurface;
  activeId: string | null;
  empty: React.ReactNode;
}

const useDebounced = (value: string, ms = 250) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
};

const Row = function ({ thread, surface, active }: { thread: AnyThread; surface: MessagingSurface; active: boolean }) {
  const who = surface.counterpart(thread);
  const mineLast = thread.last_side === surface.side;

  return (
    <Link
      href={`${surface.basePath}/${thread.id}`}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-[14px] p-3 transition-colors",
        !active && "hover:bg-page",
      )}
    >
      {active && (
        <motion.span
          layoutId="thread-active"
          transition={SPRING}
          className="bg-brand-50 absolute inset-0 rounded-[14px] shadow-[inset_0_0_0_1px_var(--brand-100)]"
        />
      )}
      <span className="relative">
        <ThreadAvatar counterpart={who} />
        {thread.unread > 0 && (
          <span className="bg-primary absolute -top-0.5 -right-0.5 size-3 rounded-full ring-2 ring-white" />
        )}
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={cn("truncate text-sm", thread.unread ? "font-extrabold" : "font-bold")}>{who.name}</span>
          <span
            className={cn(
              "shrink-0 text-[11px] tabular-nums",
              thread.unread ? "text-primary font-bold" : "text-muted-foreground",
            )}
          >
            {inboxTime(thread.last_message_at)}
          </span>
        </span>
        <span className="mt-0.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-[13px]",
              thread.unread ? "text-foreground font-semibold" : "text-muted-foreground",
            )}
          >
            {mineLast ? "You: " : ""}
            {thread.last_message ?? "No messages yet"}
          </span>
          {thread.unread > 0 ? (
            <motion.span
              key={thread.unread}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING}
              className="bg-primary min-w-5 shrink-0 rounded-full px-1.5 text-center text-[11px] leading-5 font-bold text-white tabular-nums"
            >
              {thread.unread}
            </motion.span>
          ) : thread.blocked ? (
            <Ban className="text-subtle size-3.5 shrink-0" aria-label="Blocked" />
          ) : (
            !thread.state.can_send && <Lock className="text-subtle size-3.5 shrink-0" aria-label="Read-only" />
          )}
        </span>
      </span>
    </Link>
  );
};

export const ThreadList = function ({ surface, activeId, empty }: Props) {
  const [show, setShow] = useState<Show>("ALL");
  const [query, setQuery] = useState("");
  const q = useDebounced(query.trim());
  const unread = show === "UNREAD";
  const counts = useGetData<APIResponse<UnreadCount>>({ url: surface.unreadUrl });
  const inbox = useInfiniteQuery({
    queryKey: [surface.listUrl(1, q, unread), "pages"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (await api.get<PaginatedResponse<AnyThread>>(surface.listUrl(pageParam, q, unread))).data,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    refetchInterval: 60_000,
  });
  const threads = inbox.data?.pages.flatMap((page) => page.data) ?? [];
  const total = inbox.data?.pages[0]?.total ?? 0;
  const filtered = !!q || unread;
  const unreadThreads = counts.data?.data.threads;

  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-line-2 grid gap-3 border-b p-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="text-[15px] font-bold">Inbox</p>
          {!!unreadThreads && (
            <span className="bg-brand-50 text-brand-700 rounded-full px-2 py-0.5 text-[11.5px] font-bold">
              {unreadThreads} unread
            </span>
          )}
        </div>
        <label className="focus-within:border-brand-600 focus-within:ring-brand-600/15 flex h-10 items-center gap-2 rounded-[11px] border bg-white px-3 transition-[border-color,box-shadow] focus-within:ring-4">
          <Search className="text-subtle size-4 shrink-0" />
          <span className="sr-only">Search conversations</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={surface.side === "COMPANY" ? "Search by name or RP number" : "Search by company"}
            className="placeholder:text-subtle min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="text-subtle hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <AppTabs
          fill
          tabs={[
            { value: "ALL", label: "All" },
            { value: "UNREAD", label: "Unread", count: unreadThreads },
          ]}
          value={show}
          onValueChange={setShow}
        />
      </div>

      <div className="min-h-0 overflow-x-hidden overflow-y-auto">
        {!inbox.data ? (
          <div className="grid gap-2 p-3">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-center gap-3 p-1">
                <Skeleton className="size-9.5 rounded-[12px]" />
                <div className="grid flex-1 gap-1.5">
                  <Skeleton className="h-3.5 w-2/3 rounded-full" />
                  <Skeleton className="h-3 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : threads.length === 0 ? (
          filtered ? (
            <p className="text-muted-foreground px-6 py-12 text-center text-sm">
              {q ? `No conversations match “${q}”.` : "You're all caught up."}
            </p>
          ) : (
            <div className="p-3">{empty}</div>
          )
        ) : (
          <LayoutGroup id="threads">
            {filtered && (
              <p className="text-muted-foreground px-4 pt-3 text-xs">
                {total} conversation{total === 1 ? "" : "s"}
              </p>
            )}
            <Stagger key={`${q}-${show}`} step={0.035} className="grid grid-cols-[minmax(0,1fr)] gap-0.5 p-2">
              {threads.map((thread) => (
                <StaggerItem key={thread.id}>
                  <Row thread={thread} surface={surface} active={thread.id === activeId} />
                </StaggerItem>
              ))}
            </Stagger>
            {inbox.hasNextPage && (
              <div className="flex justify-center pb-3">
                <Button
                  variant="ghost"
                  size="sm"
                  isLoading={inbox.isFetchingNextPage}
                  onClick={() => inbox.fetchNextPage()}
                >
                  Load older conversations
                </Button>
              </div>
            )}
          </LayoutGroup>
        )}
      </div>
    </div>
  );
};
