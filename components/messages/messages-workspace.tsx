"use client";

import { Keyboard, ShieldCheck } from "lucide-react";
import { MessagesArt } from "@/components/illustrations/empty-art";
import { Reveal } from "@/components/motion/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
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
  idle: { title: string; description: string; safety: string };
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <PageHeader title={title} description={lead} className={cn(threadId && "hidden lg:flex")} />
      <div
        className={cn(
          "grid min-h-[460px] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[22px] border bg-white shadow-sm lg:h-[calc(100dvh-11.5rem)] lg:grid-cols-[320px_minmax(0,1fr)]",
          threadId ? "h-[calc(100dvh-7.5rem)]" : "h-[calc(100dvh-13rem)]",
        )}
      >
        <aside className={cn("border-line-2 min-h-0 border-r", threadId && "hidden lg:block")}>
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
            <Reveal className="bg-page grid h-full place-items-center content-center gap-3 p-8 text-center">
              <MessagesArt className="size-32" />
              <p className="text-lg font-bold">{idle.title}</p>
              <p className="text-muted-foreground max-w-sm text-sm">{idle.description}</p>
              <div className="mt-3 grid w-full max-w-md gap-2 text-left">
                <p className="text-ink-2 flex items-start gap-3 rounded-[14px] border bg-white p-3.5 text-[13px] shadow-xs">
                  <ShieldCheck className="text-primary mt-px size-4 shrink-0" /> {idle.safety}
                </p>
                <p className="text-ink-2 flex items-start gap-3 rounded-[14px] border bg-white p-3.5 text-[13px] shadow-xs">
                  <Keyboard className="text-primary mt-px size-4 shrink-0" /> Enter sends a message. Shift + Enter
                  starts a new line.
                </p>
              </div>
            </Reveal>
          )}
        </section>
      </div>
    </div>
  );
};
