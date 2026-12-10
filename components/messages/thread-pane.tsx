"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { ArrowLeft, Info, SendHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { MessagesArt } from "@/components/illustrations/empty-art";
import { AppSheet } from "@/components/shared/app-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSubmitData } from "@/hooks/use-submit-data";
import api from "@/lib/api";
import { useHandleErrors } from "@/lib/handle-errors";
import { dayLabel, isSameDay, sameGroup, timeLabel, type MessagingSurface } from "@/lib/messaging";
import { DURATION, EASE_OUT, fadeUp } from "@/lib/motion";
import { cn, queryClient } from "@/lib/utils";
import { MESSAGE_MAX } from "@/schemas/workspace";
import type { AnyThread, ChatMessage, ThreadPage } from "@/types/messaging";
import { ThreadAvatar } from "./thread-avatar";

interface Props {
  surface: MessagingSurface;
  threadId: string;
  actions?: (thread: AnyThread) => React.ReactNode;
  closedNotice: (thread: AnyThread) => React.ReactNode;
}

interface BubbleProps {
  message: Pick<ChatMessage, "body" | "mine" | "sent_at">;
  joinsAbove?: boolean;
  joinsBelow?: boolean;
  pending?: boolean;
}

const Bubble = function ({ message, joinsAbove, joinsBelow, pending }: BubbleProps) {
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: pending ? 0.6 : 1, y: 0, scale: 1 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT }}
      className={cn("flex", message.mine ? "justify-end" : "justify-start", joinsAbove ? "mt-0.5" : "mt-2")}
    >
      <div
        className={cn(
          "max-w-[min(85%,34rem)] rounded-[18px] px-3.5 py-2 text-[14.5px] leading-relaxed break-words whitespace-pre-wrap",
          message.mine
            ? "from-primary to-brand-700 bg-linear-to-br text-white shadow-[0_6px_16px_-10px_var(--primary)]"
            : "border bg-white shadow-xs",
          message.mine && joinsAbove && "rounded-tr-[6px]",
          message.mine && joinsBelow && "rounded-br-[6px]",
          !message.mine && joinsAbove && "rounded-tl-[6px]",
          !message.mine && joinsBelow && "rounded-bl-[6px]",
        )}
      >
        {message.body}
        {!joinsBelow && (
          <span
            className={cn(
              "mt-0.5 block text-right text-[10.5px] tabular-nums",
              message.mine ? "text-white/75" : "text-muted-foreground",
            )}
          >
            {pending ? "Sending…" : timeLabel(message.sent_at)}
          </span>
        )}
      </div>
    </motion.div>
  );
};

const DayDivider = function ({ iso }: { iso: string }) {
  return (
    <div className="my-4 flex items-center gap-3" role="separator">
      <span className="bg-border h-px flex-1" />
      <span className="text-muted-foreground rounded-full border bg-white px-3 py-1 text-[11px] font-semibold shadow-xs">
        {dayLabel(iso)}
      </span>
      <span className="bg-border h-px flex-1" />
    </div>
  );
};

interface ComposerProps {
  disabled: boolean;
  onSend: (text: string) => void;
  restore: string | null;
}

const Composer = function ({ disabled, onSend, restore }: ComposerProps) {
  const [body, setBody] = useState("");
  const [restored, setRestored] = useState(restore);

  // A failed send hands its text back so nothing typed is lost.
  if (restore !== restored) {
    setRestored(restore);
    if (restore) setBody(restore);
  }

  const submit = () => {
    const text = body.trim();
    if (!text || disabled) return;
    setBody("");
    onSend(text);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="bg-white p-3"
    >
      <div
        className={cn(
          "focus-within:border-brand-600 focus-within:ring-brand-600/15 rounded-[16px] border bg-white shadow-xs transition-[border-color,box-shadow] focus-within:ring-4",
          disabled && "bg-page opacity-70",
        )}
      >
        <label className="sr-only" htmlFor="composer">
          Write a message
        </label>
        <textarea
          id="composer"
          value={body}
          disabled={disabled}
          maxLength={MESSAGE_MAX}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder={disabled ? "You can't send messages here right now" : "Write a message"}
          className="placeholder:text-subtle block field-sizing-content max-h-40 min-h-12 w-full resize-none bg-transparent px-4 pt-3 pb-1 text-[15px] outline-none"
        />
        <div className="flex items-center justify-between gap-3 px-2 pb-2 pl-4">
          <p className="text-subtle text-[11.5px] max-sm:hidden">
            <b className="text-muted-foreground">Enter</b> to send ·{" "}
            <b className="text-muted-foreground">Shift + Enter</b> for a new line
          </p>
          <span className="flex items-center gap-2.5 sm:ml-auto">
            {body.length > MESSAGE_MAX * 0.8 && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  body.length > MESSAGE_MAX * 0.95 ? "text-destructive" : "text-warn",
                )}
              >
                {body.length}/{MESSAGE_MAX}
              </span>
            )}
          </span>
          <Button type="submit" size="sm" disabled={disabled || !body.trim()} className="max-sm:ml-auto">
            Send <SendHorizontal />
          </Button>
        </div>
      </div>
    </form>
  );
};

export const ThreadPane = function ({ surface, threadId, actions, closedNotice }: Props) {
  const url = surface.threadUrl(threadId);
  const scroller = useRef<HTMLDivElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const page = useInfiniteQuery({
    queryKey: [url, "pages"],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      (
        await api.get<{ data: ThreadPage<AnyThread> }>(
          pageParam ? `${url}?before=${encodeURIComponent(pageParam)}` : url,
        )
      ).data.data,
    getNextPageParam: (last) => (last.has_more ? last.messages[0]?.sent_at : undefined),
    refetchInterval: 30_000,
    retry: false,
  });

  const pages = page.data?.pages ?? [];
  const thread = pages[0]?.thread;
  const unlock = pages[0]?.unlock ?? null;
  const messages = [...pages].reverse().flatMap((entry) => entry.messages);
  const newest = messages.at(-1)?.id;
  const [pending, setPending] = useState<{ text: string; after: string | undefined } | null>(null);
  const [restore, setRestore] = useState<string | null>(null);
  const handleErrors = useHandleErrors();
  const send = useSubmitData<{ body: string }>({
    url: surface.sendUrl(threadId),
    silent: true,
    onError: (error) => {
      setRestore(pending?.text ?? null);
      setPending(null);
      handleErrors(error);
    },
  });
  const showPending = pending && pending.after === newest ? pending : null;

  // Reading the newest page marks the thread read on the server, so the badges refetch, never this thread.
  useEffect(() => {
    if (!newest) return;
    queryClient.invalidateQueries({
      predicate: (query) => {
        const key = String(query.queryKey[0] ?? "");
        return (key.startsWith(surface.prefix) && !key.startsWith(url)) || !!surface.extraKeys?.includes(key);
      },
    });
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [newest, url, surface.prefix, surface.extraKeys]);

  const back = (
    <Button asChild variant="ghost" size="icon-sm" className="-ml-1 lg:hidden" aria-label="All conversations">
      <Link href={surface.basePath}>
        <ArrowLeft />
      </Link>
    </Button>
  );

  if (page.isError) {
    return (
      <div className="grid h-full place-items-center content-center gap-3 p-6 text-center">
        <MessagesArt className="size-28" />
        <p className="font-bold">This conversation isn&apos;t available</p>
        <Button asChild variant="outline">
          <Link href={surface.basePath}>All conversations</Link>
        </Button>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="grid h-full grid-rows-[auto_1fr_auto]">
        <div className="flex items-center gap-3 border-b p-3">
          <Skeleton className="size-9.5 rounded-[12px]" />
          <Skeleton className="h-5 w-40" />
        </div>
        <div className="bg-page grid content-end gap-3 p-4">
          <Skeleton className="h-12 w-2/3 rounded-[18px] bg-white" />
          <Skeleton className="ml-auto h-12 w-1/2 rounded-[18px]" />
        </div>
        <Skeleton className="m-3 h-22 rounded-[16px]" />
      </div>
    );
  }

  const who = surface.counterpart(thread);
  const notice = thread.state.can_send ? null : closedNotice(thread);
  const details = surface.details(thread, unlock);

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="border-line-2 flex items-center gap-3 border-b bg-white/90 px-3 py-2.5 backdrop-blur sm:px-4">
          {back}
          <ThreadAvatar counterpart={who} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{who.name}</p>
            {who.sub && <p className="text-muted-foreground truncate text-xs">{who.sub}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {actions?.(thread)}
            <Button
              variant="ghost"
              size="icon-sm"
              className="xl:hidden"
              aria-label="Conversation details"
              onClick={() => setDetailsOpen(true)}
            >
              <Info />
            </Button>
          </div>
        </div>

        <div ref={scroller} className="bg-page min-h-0 overflow-y-auto px-3 py-4 sm:px-6">
          {page.hasNextPage && (
            <div className="mb-3 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                className="bg-white"
                isLoading={page.isFetchingNextPage}
                onClick={() => page.fetchNextPage()}
              >
                Load earlier messages
              </Button>
            </div>
          )}
          <div className="grid">
            {messages.map((message, index) => {
              const previous = messages[index - 1];
              const next = messages[index + 1];
              const newDay = !previous || !isSameDay(previous.sent_at, message.sent_at);
              const joinsAbove = sameGroup(previous, message);
              const joinsBelow = sameGroup(message, next);
              const showSender = message.side === "COMPANY" && !!message.sender_name && !joinsAbove;
              return (
                <Fragment key={message.id}>
                  {newDay && <DayDivider iso={message.sent_at} />}
                  {showSender && (
                    <p
                      className={cn(
                        "text-muted-foreground mt-2 -mb-1 px-1 text-[11px] font-semibold",
                        message.mine && "text-right",
                      )}
                    >
                      {message.sender_name}
                    </p>
                  )}
                  <Bubble message={message} joinsAbove={joinsAbove} joinsBelow={joinsBelow} />
                </Fragment>
              );
            })}
            <AnimatePresence>
              {showPending && (
                <Bubble key="pending" message={{ body: showPending.text, mine: true, sent_at: "" }} pending />
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="border-line-2 grid border-t">
          <AnimatePresence initial={false}>
            {notice && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="show"
                exit="exit"
                className="text-ink-2 bg-warn-50 border-warn-100 border-b px-4 py-3 text-[13px]"
              >
                {notice}
              </motion.div>
            )}
          </AnimatePresence>
          <Composer
            key={threadId}
            disabled={!thread.state.can_send}
            restore={restore}
            onSend={(text) => {
              setRestore(null);
              setPending({ text, after: newest });
              send.mutate({ body: text });
            }}
          />
        </div>
      </div>

      <aside className="border-line-2 min-h-0 overflow-y-auto border-l max-xl:hidden">{details}</aside>
      <AppSheet isOpen={detailsOpen} onOpenChange={setDetailsOpen} title="Conversation details" side="right">
        {details}
      </AppSheet>
    </div>
  );
};
