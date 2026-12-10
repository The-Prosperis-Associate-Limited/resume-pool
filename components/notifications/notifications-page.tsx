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
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationsPage as Page } from "@/types/dashboard";

const ICONS: Record<string, { icon: LucideIcon; tone: string }> = {
  PROFILE: { icon: UserRound, tone: "bg-brand-50 text-primary" },
  UNLOCK: { icon: LockOpen, tone: "bg-highlight-50 text-warn" },
  MESSAGE: { icon: MessagesSquare, tone: "bg-info-50 text-info" },
  HIRE: { icon: PartyPopper, tone: "bg-violet-50 text-violet" },
  BILLING: { icon: CreditCard, tone: "bg-success-50 text-success" },
};

const Row = function ({ notification }: { notification: AppNotification }) {
  const unread = notification.status === "UNREAD";
  const { icon: Icon, tone } = ICONS[notification.type] ?? { icon: Bell, tone: "bg-line-2 text-ink-2" };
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
          "grid size-10 shrink-0 place-items-center rounded-[12px] transition-opacity",
          tone,
          !unread && "opacity-60",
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

  const className = cn(
    "hover:bg-page flex items-start gap-3 rounded-[14px] px-3 py-3 transition-colors",
    unread && "from-brand-50/70 bg-linear-to-r to-transparent to-50%",
  );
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

const EMPTY_COPY = {
  CANDIDATE: "We'll let you know here when something happens, like a review decision or a company unlocking your CV.",
  CLIENT:
    "We'll let you know here when something happens, like a candidate replying, a teammate joining or your payment being confirmed.",
  ADMIN: "We'll let you know here when something needs you, like a payment to confirm or a CV report.",
} as const;

export const NotificationsPage = function () {
  const role = useViewerRole();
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
      <PageHeader title="Notifications" description="Reviews, unlocks, messages and anything else that needs you.">
        {!!data?.unread && (
          <Button variant="outline" onClick={() => readAll.mutate()} isLoading={readAll.isPending}>
            <CheckCheck /> Mark all as read
          </Button>
        )}
      </PageHeader>

      {!data ? (
        <Skeleton className="h-80 rounded-[18px]" />
      ) : data.data.length === 0 ? (
        <EmptyState
          art={<NotificationsArt className="h-24 w-32" />}
          title="Nothing here yet"
          description={EMPTY_COPY[role ?? "CANDIDATE"] ?? EMPTY_COPY.CANDIDATE}
        />
      ) : (
        <Stagger key={page} step={0.03} className="grid gap-0.5 rounded-[18px] border bg-white p-2 shadow-xs">
          {data.data.map((notification) => (
            <StaggerItem key={notification.id}>
              <Row notification={notification} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Newer
          </Button>
          <span className="text-muted-foreground tabular-nums">
            Page {data.page} of {data.totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>
            Older
          </Button>
        </div>
      )}
    </div>
  );
};
