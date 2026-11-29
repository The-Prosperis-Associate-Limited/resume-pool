"use client";

import { MessagesArt } from "@/components/illustrations/empty-art";
import { Reveal } from "@/components/motion/motion-primitives";
import { useLiveMessages } from "@/hooks/use-live-messages";
import type { MessagingSurface } from "@/lib/messaging";
import { cn } from "@/lib/utils";
import type { AnyThread } from "@/types/messaging";
import { ThreadList } from "./thread-list";
import { ThreadPane } from "./thread-pane";

interface Props {
  surface: MessagingSurface;
  threadId: string | null;
  title: string;
  lead: string;
  emptyList: React.ReactNode;
  idle: { title: string; description: string };
  actions?: (thread: AnyThread) => React.ReactNode;
  closedNotice: (thread: AnyThread) => React.ReactNode;
}

export const MessagesWorkspace = function ({
  surface,
  threadId,
  title,
  lead,
  emptyList,
  idle,
  actions,
  closedNotice,
}: Props) {
  useLiveMessages({ prefix: surface.prefix, extraKeys: surface.extraKeys });

  return (
    <div className="grid gap-4">
      <div className={cn(threadId && "hidden lg:block")}>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-1">{lead}</p>
      </div>
      <div
        className={cn(
          "grid min-h-[420px] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border bg-white lg:h-[calc(100dvh-11rem)] lg:grid-cols-[320px_minmax(0,1fr)]",
          threadId ? "h-[calc(100dvh-7.5rem)]" : "",
        )}
      >
        <aside className={cn("min-h-0 overflow-x-hidden overflow-y-auto border-r", threadId && "hidden lg:block")}>
          <ThreadList surface={surface} activeId={threadId} empty={emptyList} />
        </aside>
        <section className={cn("min-h-0", !threadId && "hidden lg:block")}>
          {threadId ? (
            <ThreadPane
              key={threadId}
              surface={surface}
              threadId={threadId}
              actions={actions}
              closedNotice={closedNotice}
            />
          ) : (
            <Reveal className="grid h-full place-items-center content-center gap-3 p-8 text-center">
              <MessagesArt className="size-32" />
              <p className="text-lg font-bold">{idle.title}</p>
              <p className="text-muted-foreground max-w-sm text-sm">{idle.description}</p>
            </Reveal>
          )}
        </section>
      </div>
    </div>
  );
};
