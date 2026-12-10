"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { inboxTime, type MessagingSurface } from "@/lib/messaging";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AnyThread } from "@/types/messaging";
import type { PaginatedResponse } from "@/types/response";
import { ThreadAvatar } from "./thread-avatar";

interface Props {
  surface: MessagingSurface;
  activeId: string | null;
  empty: React.ReactNode;
}

export const ThreadList = function ({ surface, activeId, empty }: Props) {
  const inbox = useInfiniteQuery({
    queryKey: [surface.listUrl(1), "pages"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => (await api.get<PaginatedResponse<AnyThread>>(surface.listUrl(pageParam))).data,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    refetchInterval: 60_000,
  });
  const threads = inbox.data?.pages.flatMap((page) => page.data) ?? [];

  if (!inbox.data) {
    return (
      <div className="grid gap-2 p-3">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  if (threads.length === 0) return <div className="p-3">{empty}</div>;

  return (
    <LayoutGroup id="threads">
      <Stagger step={0.035} className="grid grid-cols-[minmax(0,1fr)] gap-0.5 p-2">
        {threads.map((thread) => {
          const who = surface.counterpart(thread);
          const active = thread.id === activeId;
          const mineLast = thread.last_side === surface.side;
          return (
            <StaggerItem key={thread.id}>
              <Link
                href={`${surface.basePath}/${thread.id}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3 rounded-[12px] p-3 transition-colors",
                  !active && "hover:bg-page",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="thread-active"
                    transition={SPRING}
                    className="bg-brand-50 absolute inset-0 rounded-[12px]"
                  />
                )}
                <ThreadAvatar counterpart={who} className="relative" />
                <span className="relative min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-sm", thread.unread ? "font-extrabold" : "font-bold")}>
                      {who.name}
                    </span>
                    <span className="text-muted-foreground shrink-0 text-[11px] tabular-nums">
                      {inboxTime(thread.last_message_at)}
                    </span>
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-[13px]",
                        thread.unread ? "text-foreground font-semibold" : "text-muted-foreground",
                      )}
                    >
                      {mineLast ? "You: " : ""}
                      {thread.last_message ?? "No messages yet"}
                    </span>
                    {thread.unread > 0 && (
                      <motion.span
                        key={thread.unread}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={SPRING}
                        className="bg-primary min-w-5 shrink-0 rounded-full px-1.5 text-center text-[11px] leading-5 font-bold text-white tabular-nums"
                      >
                        {thread.unread}
                      </motion.span>
                    )}
                  </span>
                </span>
              </Link>
            </StaggerItem>
          );
        })}
      </Stagger>
      {inbox.hasNextPage && (
        <div className="flex justify-center pb-3">
          <Button
            variant="ghost"
            size="sm"
            className="rounded-lg"
            isLoading={inbox.isFetchingNextPage}
            onClick={() => inbox.fetchNextPage()}
          >
            Load older conversations
          </Button>
        </div>
      )}
    </LayoutGroup>
  );
};
