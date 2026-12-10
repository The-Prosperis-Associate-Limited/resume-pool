"use client";

import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  CreditCard,
  Flag,
  LockOpen,
  Megaphone,
  MessagesSquare,
  PartyPopper,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Meter } from "@/components/charts/meter";
import { NotificationsArt } from "@/components/illustrations/empty-art";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { isSameDay } from "@/lib/messaging";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType, NotificationsPage as Page } from "@/types/dashboard";
import type { APIResponse } from "@/types/response";

const TYPES: Record<NotificationType, { label: string; icon: LucideIcon; tone: string; bar: string }> = {
  PROFILE: { label: "Profile and reviews", icon: UserRound, tone: "bg-brand-50 text-primary", bar: "bg-primary" },
  UNLOCK: { label: "Unlocks", icon: LockOpen, tone: "bg-highlight-50 text-warn", bar: "bg-highlight" },
  MESSAGE: { label: "Messages", icon: MessagesSquare, tone: "bg-info-50 text-info", bar: "bg-info" },
  HIRE: { label: "Hires", icon: PartyPopper, tone: "bg-violet-50 text-violet", bar: "bg-violet" },
  BILLING: { label: "Billing", icon: CreditCard, tone: "bg-success-50 text-success", bar: "bg-success" },
  TEAM: { label: "Team", icon: Users, tone: "bg-info-50 text-info", bar: "bg-info" },
  REPORT: { label: "Reports", icon: Flag, tone: "bg-rose-50 text-rose", bar: "bg-rose" },
  ABUSE: { label: "Abuse watch", icon: AlertTriangle, tone: "bg-danger-50 text-destructive", bar: "bg-destructive" },
  ACCOUNT: { label: "Account", icon: ShieldCheck, tone: "bg-line-2 text-ink-2", bar: "bg-ink-2" },
  ANNOUNCEMENT: { label: "News", icon: Megaphone, tone: "bg-brand-50 text-brand-700", bar: "bg-brand-700" },
};

const FALLBACK = { label: "Updates", icon: Bell, tone: "bg-line-2 text-ink-2", bar: "bg-ink-2" };

const EMPTY_COPY = {
  CANDIDATE: "We'll let you know here when something happens, like a review decision or a company unlocking your CV.",
  CLIENT:
    "We'll let you know here when something happens, like a candidate replying, a teammate joining or your payment being confirmed.",
  ADMIN: "We'll let you know here when something needs you, like a payment to confirm or a CV report.",
} as const;

type Show = "ALL" | "UNREAD";

const dayHeading = (iso: string) => {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  if (isSameDay(iso, today.toISOString())) return "Today";
  if (isSameDay(iso, yesterday.toISOString())) return "Yesterday";
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(date.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });
};

const Entry = function ({ notification, last }: { notification: AppNotification; last: boolean }) {
  const unread = notification.status === "UNREAD";
  const type = TYPES[notification.type as NotificationType] ?? FALLBACK;
  const markRead = useSubmitData<void>({
    url: API_ENDPOINTS.notifications.read(notification.id),
    method: "patch",
    getBody: () => ({}),
    silent: true,
  });
  const onOpen = () => unread && markRead.mutate();

  const content = (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className={cn("text-sm", unread ? "font-bold" : "font-semibold")}>
          {notification.title ?? type.label}
        </span>
        <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
          {relativeTime(notification.createdAt)}
        </span>
      </span>
      <span className="text-muted-foreground mt-0.5 block text-[13px]">{notification.message}</span>
      {notification.actionUrl && (
        <span className="text-primary mt-2 inline-flex items-center gap-1 text-[12.5px] font-bold">
          {notification.actionLabel ?? "Open"} <ArrowRight className="size-3.5" />
        </span>
      )}
    </>
  );

  const box = cn(
    "block min-w-0 flex-1 rounded-[14px] border px-4 py-3 text-left transition-colors",
    unread ? "border-brand-100 bg-brand-50/50 hover:bg-brand-50" : "hover:bg-page border-transparent",
  );

  return (
    <div className="relative flex gap-3.5">
      <div className="relative flex flex-col items-center">
        <span
          className={cn(
            "relative z-10 grid size-9.5 shrink-0 place-items-center rounded-[12px] ring-4 ring-white",
            type.tone,
          )}
        >
          <type.icon className="size-4" />
          {unread && <span className="bg-primary absolute -top-1 -right-1 size-2.5 rounded-full ring-2 ring-white" />}
        </span>
        {!last && <span className="bg-border absolute top-9.5 -bottom-2 w-px" />}
      </div>
      <div className="min-w-0 flex-1 pb-2">
        {notification.actionUrl ? (
          <Link href={notification.actionUrl} onClick={onOpen} className={box}>
            {content}
          </Link>
        ) : (
          <button type="button" onClick={onOpen} className={cn(box, "w-full")}>
            {content}
            {unread && <span className="sr-only"> Mark as read</span>}
          </button>
        )}
      </div>
    </div>
  );
};

const Feed = function ({ notifications }: { notifications: AppNotification[] }) {
  const days: { heading: string; items: AppNotification[] }[] = [];
  for (const notification of notifications) {
    const heading = dayHeading(notification.createdAt);
    const current = days.at(-1);
    if (current?.heading === heading) current.items.push(notification);
    else days.push({ heading, items: [notification] });
  }

  return (
    <div className="grid gap-5 px-4 py-5 sm:px-5">
      {days.map((day) => (
        <section key={day.heading}>
          <h3 className="text-muted-foreground mb-3 text-[11.5px] font-bold tracking-[0.08em] uppercase">
            {day.heading}
          </h3>
          <Stagger step={0.03} className="grid">
            {day.items.map((notification, index) => (
              <StaggerItem key={notification.id}>
                <Entry notification={notification} last={index === day.items.length - 1} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      ))}
    </div>
  );
};

const TypeChips = function ({
  byType,
  value,
  onChange,
}: {
  byType: Page["by_type"];
  value: NotificationType | null;
  onChange: (value: NotificationType | null) => void;
}) {
  const present = (Object.keys(TYPES) as NotificationType[]).filter((type) => (byType[type]?.total ?? 0) > 0);
  if (present.length < 2) return null;

  const chip = (key: NotificationType | null, label: string, count?: number) => {
    const active = value === key;
    return (
      <button
        key={key ?? "all"}
        type="button"
        aria-pressed={active}
        onClick={() => onChange(key)}
        className={cn(
          "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition-colors",
          active ? "border-transparent text-white" : "text-ink-2 hover:bg-page bg-white",
        )}
      >
        {active && (
          <motion.span
            layoutId="notification-type"
            transition={SPRING}
            className="bg-ink absolute inset-0 rounded-full"
          />
        )}
        <span className="relative">{label}</span>
        {count !== undefined && (
          <span className={cn("relative tabular-nums", active ? "text-white/70" : "text-subtle")}>{count}</span>
        )}
      </button>
    );
  };

  return (
    <LayoutGroup id="notification-types">
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
        {chip(null, "Every type")}
        {present.map((type) => chip(type, TYPES[type].label, byType[type]?.total))}
      </div>
    </LayoutGroup>
  );
};

const Breakdown = function ({ byType }: { byType: Page["by_type"] }) {
  const rows = (Object.keys(TYPES) as NotificationType[])
    .map((type) => ({ type, ...(byType[type] ?? { total: 0, unread: 0 }) }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...rows.map((row) => row.total));

  if (!rows.length) return null;

  return (
    <Card className="gap-0 p-5">
      <CardHead title="By type" sub="Everything you've been sent" />
      <ul className="mt-4 grid gap-3.5">
        {rows.map((row) => {
          const type = TYPES[row.type];
          return (
            <li key={row.type} className="grid gap-1.5">
              <p className="flex items-center justify-between gap-2 text-[13px]">
                <span className="flex items-center gap-2 font-semibold">
                  <type.icon className="text-muted-foreground size-3.5" /> {type.label}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {row.unread > 0 && <b className="text-primary">{row.unread} new · </b>}
                  {row.total}
                </span>
              </p>
              <Meter value={(row.total / max) * 100} label={`${type.label}: ${row.total}`} fillClassName={type.bar} />
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

const EmailPreferences = function () {
  const { data } = useGetData<APIResponse<{ product_news: boolean }>>({ url: API_ENDPOINTS.notifications.preferences });
  const save = useSubmitData<{ product_news: boolean }>({
    url: API_ENDPOINTS.notifications.preferences,
    method: "put",
    onSuccessMessage: (body) => (body.product_news ? "You'll get product news by email" : "Product news turned off"),
  });
  const on = save.isPending ? !!save.variables?.product_news : !!data?.data.product_news;

  return (
    <Card className="gap-0 p-5">
      <CardHead title="Email" sub="What we send to your inbox" />
      <label className="mt-4 flex items-start justify-between gap-4">
        <span>
          <b className="block text-[13px]">Product news</b>
          <span className="text-muted-foreground block text-xs">
            Now and then, an email about new CVplace features. Off unless you turn it on.
          </span>
        </span>
        <Switch
          checked={on}
          disabled={!data || save.isPending}
          onCheckedChange={(checked) => save.mutate({ product_news: checked })}
          aria-label="Product news emails"
        />
      </label>
    </Card>
  );
};

export const NotificationsPage = function () {
  const role = useViewerRole();
  const [page, setPage] = useState(1);
  const [show, setShow] = useState<Show>("ALL");
  const [type, setType] = useState<NotificationType | null>(null);
  const { data } = useGetData<Page>({
    url: API_ENDPOINTS.notifications.list(page, show === "UNREAD" ? "UNREAD" : "", type ?? ""),
    staleTime: 0,
  });
  const readAll = useSubmitData<void>({
    url: API_ENDPOINTS.notifications.readAll,
    method: "patch",
    getBody: () => ({}),
    onSuccessMessage: "All caught up",
  });
  const everything = data ? Object.values(data.by_type).reduce((sum, entry) => sum + (entry?.total ?? 0), 0) : 0;

  const filter = (next: { show?: Show; type?: NotificationType | null }) => {
    if (next.show !== undefined) setShow(next.show);
    if (next.type !== undefined) setType(next.type);
    setPage(1);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        eyebrow={data?.unread ? `${data.unread} unread` : "All caught up"}
        title="Notifications"
        description="Reviews, unlocks, messages and anything else that needs you."
      >
        {!!data?.unread && (
          <Button variant="outline" onClick={() => readAll.mutate()} isLoading={readAll.isPending}>
            <CheckCheck /> Mark all as read
          </Button>
        )}
      </PageHeader>

      {data && everything === 0 ? (
        <EmptyState
          art={<NotificationsArt className="h-24 w-32" />}
          title="Nothing here yet"
          description={EMPTY_COPY[role ?? "CANDIDATE"] ?? EMPTY_COPY.CANDIDATE}
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="gap-0 overflow-hidden p-0">
            <div className="border-line-2 grid gap-3.5 border-b px-4 pt-5 pb-4 sm:px-5">
              <CardHead
                title="Activity"
                sub={data ? `${data.total} notification${data.total === 1 ? "" : "s"} · newest first` : " "}
                aside={
                  <AppTabs
                    tabs={[
                      { value: "ALL", label: "All" },
                      { value: "UNREAD", label: "Unread", count: data?.unread },
                    ]}
                    value={show}
                    onValueChange={(value) => filter({ show: value })}
                  />
                }
              />
              {data && <TypeChips byType={data.by_type} value={type} onChange={(value) => filter({ type: value })} />}
            </div>

            {!data ? (
              <div className="grid gap-4 p-5">
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="flex gap-3.5">
                    <Skeleton className="size-9.5 rounded-[12px]" />
                    <Skeleton className="h-16 flex-1 rounded-[14px]" />
                  </div>
                ))}
              </div>
            ) : data.data.length === 0 ? (
              <p className="text-muted-foreground px-5 py-14 text-center text-sm">
                {show === "UNREAD" ? "You're all caught up." : "Nothing of this type yet."}
              </p>
            ) : (
              <Reveal key={`${show}-${type}-${page}`}>
                <Feed notifications={data.data} />
              </Reveal>
            )}

            {data && data.totalPages > 1 && (
              <div className="border-line-2 bg-page/60 border-t px-5 py-3">
                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  total={data.total}
                  noun="notifications"
                  onPageChange={setPage}
                />
              </div>
            )}
          </Card>

          <div className="grid gap-5">
            {data ? <Breakdown byType={data.by_type} /> : <Skeleton className="h-56 rounded-[18px]" />}
            <EmailPreferences />
          </div>
        </div>
      )}
    </div>
  );
};
