"use client";

import {
  Bell,
  CheckCheck,
  CreditCard,
  LockOpen,
  MessagesSquare,
  PartyPopper,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NotificationsArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationsPage as Page } from "@/types/dashboard";

const ICONS: Record<string, LucideIcon> = {
  PROFILE: UserRound,
  UNLOCK: LockOpen,
  MESSAGE: MessagesSquare,
  HIRE: PartyPopper,
  BILLING: CreditCard,
};

const Row = function ({ notification }: { notification: AppNotification }) {
  const unread = notification.status === "UNREAD";
  const Icon = ICONS[notification.type] ?? Bell;
  const markRead = useSubmitData<void>({
    url: API_ENDPOINTS.notifications.read(notification.id),
    method: "patch",
    getBody: () => ({}),
    silent: true,
  });

  const body = (
    <>
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl",
          unread ? "bg-brand-50 text-primary" : "bg-page text-muted-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-3">
          <span className={cn("text-sm", unread ? "font-bold" : "font-semibold")}>
            {notification.title ?? "Update"}
          </span>
          <span className="text-muted-foreground shrink-0 text-xs">{relativeTime(notification.createdAt)}</span>
        </span>
        <span className="text-muted-foreground mt-0.5 block text-[13px]">{notification.message}</span>
      </span>
      {unread && <span className="bg-primary mt-2 size-2 shrink-0 rounded-full" aria-label="Unread" />}
    </>
  );

  const className = "hover:bg-page flex items-start gap-3 rounded-xl px-3 py-3 transition-colors";
  const onOpen = () => unread && markRead.mutate();

  return notification.actionUrl ? (
    <Link href={notification.actionUrl} onClick={onOpen} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onOpen} className={cn(className, "w-full text-left")}>
      {body}
    </button>
  );
};

export const NotificationsPage = function () {
  const [page, setPage] = useState(1);
  const { data } = useGetData<Page>({ url: API_ENDPOINTS.notifications.list(page), staleTime: 0 });
  const readAll = useSubmitData<void>({
    url: API_ENDPOINTS.notifications.readAll,
    method: "patch",
    getBody: () => ({}),
    onSuccessMessage: "All caught up",
  });

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-1">Reviews, unlocks, messages and anything else that needs you.</p>
        </div>
        {!!data?.unread && (
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => readAll.mutate()}
            isLoading={readAll.isPending}
          >
            <CheckCheck /> Mark all as read
          </Button>
        )}
      </div>

      {!data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState
          art={<NotificationsArt className="h-24 w-32" />}
          title="Nothing here yet"
          description="We'll let you know here when something happens, like a review decision or a company unlocking your CV."
        />
      ) : (
        <Stagger key={page} step={0.03} className="grid rounded-2xl border bg-white p-2">
          {data.data.map((notification) => (
            <StaggerItem key={notification.id}>
              <Row notification={notification} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Newer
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
            Older
          </Button>
        </div>
      )}
    </div>
  );
};
