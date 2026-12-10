"use client";

import { Bookmark, CalendarDays, Contact, LockOpen, MessagesSquare, PhoneCall, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { StackedBars } from "@/components/charts/stacked-bars";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { CandidateDashboard, UnlockFilter, UnlocksPage as Page } from "@/types/dashboard";
import type { APIResponse } from "@/types/response";
import { HiddenFrom } from "./dashboard/side-cards";
import { UNLOCK_COLUMNS, UnlockJourneyRow } from "./unlock-journey-row";

const FILTERS: { value: UnlockFilter; label: string; empty: string }[] = [
  { value: "ALL", label: "All", empty: "" },
  { value: "MESSAGED", label: "Messaged you", empty: "No company has messaged you yet." },
  { value: "SHORTLISTED", label: "Shortlisted you", empty: "No company that unlocked you has shortlisted you yet." },
  { value: "WAITING", label: "Not in touch yet", empty: "Every company that unlocked you has messaged you." },
];

const MEANS = [
  { icon: Contact, text: "They can see your name, phone, email and the CV you uploaded." },
  { icon: PhoneCall, text: "Expect a call, an email or a message here. You can reply to messages in Messages." },
  { icon: ShieldCheck, text: "Only companies on a paid plan can unlock, and every unlock is logged." },
];

const Stats = function ({ data }: { data: Page }) {
  const { summary } = data;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Companies unlocked you"
        icon={LockOpen}
        value={summary.total}
        spark={data.weekly.map((week) => week.unlocks)}
      />
      <StatCard label="In the last 30 days" icon={CalendarDays} tone="info" value={summary.last_30_days} />
      <StatCard
        label="Shortlisted you"
        icon={Bookmark}
        tone="violet"
        value={summary.shortlisted}
        footer={summary.total ? `${Math.round((summary.shortlisted / summary.total) * 100)}% of unlocks` : undefined}
      />
      <StatCard
        label="Messaged you"
        icon={MessagesSquare}
        tone="amber"
        value={summary.messaged}
        footer={summary.total ? `${Math.round((summary.messaged / summary.total) * 100)}% of unlocks` : undefined}
      />
    </div>
  );
};

const Weekly = function ({ weekly }: { weekly: Page["weekly"] }) {
  const total = weekly.reduce((sum, week) => sum + week.unlocks, 0);

  return (
    <Card className="gap-0 p-5">
      <CardHead title="Unlocks by week" sub={`${total} in the last 12 weeks`} />
      <div className="mt-4">
        <StackedBars
          series={[{ name: "Unlocks", color: "var(--primary)", values: weekly.map((week) => week.unlocks) }]}
          labels={weekly.map((week) => `w/c ${formatDate(week.week_start, false)}`)}
          height={150}
          ariaLabel="Unlocks per week for the last 12 weeks"
        />
      </div>
    </Card>
  );
};

const WhatItMeans = function () {
  return (
    <Card className="gap-0 p-5">
      <CardHead title="What an unlock means" />
      <ul className="mt-3 grid gap-3">
        {MEANS.map((item) => (
          <li key={item.text} className="text-ink-2 flex gap-3 text-[13px]">
            <span className="bg-brand-50 text-primary grid size-8 shrink-0 place-items-center rounded-[10px]">
              <item.icon className="size-4" />
            </span>
            <span className="pt-1.5">{item.text}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

const ListSkeleton = function () {
  return (
    <div className="divide-line-2 divide-y">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-3 px-5 py-4">
          <Skeleton className="size-10 rounded-[12px]" />
          <div className="grid flex-1 gap-1.5">
            <Skeleton className="h-3.5 w-1/3 rounded-full" />
            <Skeleton className="h-3 w-1/2 rounded-full" />
          </div>
          <Skeleton className="h-7 w-40 rounded-full max-md:hidden" />
        </div>
      ))}
    </div>
  );
};

export const UnlocksPage = function () {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<UnlockFilter>("ALL");
  const { data } = useGetData<Page>({ url: API_ENDPOINTS.candidate.unlocks(page, filter), staleTime: 0 });
  const dashboard = useGetData<APIResponse<CandidateDashboard>>({ url: API_ENDPOINTS.candidate.dashboard });
  const hidden = dashboard.data?.data.hidden_companies;

  const choose = (value: UnlockFilter) => {
    setFilter(value);
    setPage(1);
  };

  if (data && data.summary.total === 0) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <PageHeader
          eyebrow="Your CV"
          title="Who unlocked your CV"
          description="Every company here paid to see your full CV, name and contact details."
        />
        <EmptyState
          art={<UnlockedCvArt className="h-24 w-32" />}
          title="No unlocks yet"
          description="When a company unlocks your CV, it appears here and we email you, so you always know who has your details."
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        eyebrow="Your CV"
        title="Who unlocked your CV"
        description="Every company here paid to see your full CV, name and contact details. Expect to hear from them by phone, email or a message here."
      />

      {data ? <Stats data={data} /> : <Skeleton className="h-32 rounded-[18px]" />}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-0 overflow-hidden p-0">
          <div className="grid gap-3.5 px-4 pt-5 pb-4 sm:px-5">
            <CardHead
              title="Companies with your CV"
              sub={data ? `${data.counts.ALL} compan${data.counts.ALL === 1 ? "y" : "ies"} · newest first` : " "}
            />
            <div className="-mx-1 overflow-x-auto px-1 pb-0.5">
              <AppTabs
                tabs={FILTERS.map((entry) => ({
                  value: entry.value,
                  label: entry.label,
                  count: data?.counts[entry.value],
                }))}
                value={filter}
                onValueChange={choose}
              />
            </div>
          </div>

          <div
            className={cn(
              "text-muted-foreground border-line-2 bg-page/60 grid gap-5 border-y px-5 py-2.5 text-[11.5px] font-semibold tracking-wide uppercase max-md:hidden",
              UNLOCK_COLUMNS,
            )}
          >
            <span>Company</span>
            <span>Unlocked</span>
            <span>Progress</span>
            <span className="text-right">Next</span>
          </div>

          {!data ? (
            <ListSkeleton />
          ) : data.data.length === 0 ? (
            <p className="text-muted-foreground border-line-2 border-t px-5 py-12 text-center text-sm md:border-t-0">
              {FILTERS.find((entry) => entry.value === filter)?.empty}
            </p>
          ) : (
            <Stagger key={`${filter}-${page}`} className="divide-line-2 border-line-2 divide-y border-t md:border-t-0">
              {data.data.map((unlock) => (
                <StaggerItem key={`${unlock.company.name}-${unlock.unlocked_at}`}>
                  <UnlockJourneyRow unlock={unlock} />
                </StaggerItem>
              ))}
            </Stagger>
          )}

          {data && data.totalPages > 1 && (
            <div className="border-line-2 bg-page/60 border-t px-5 py-3">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                noun="companies"
                onPageChange={setPage}
              />
            </div>
          )}
        </Card>

        <Reveal className="grid gap-5">
          {data ? <Weekly weekly={data.weekly} /> : <Skeleton className="h-56 rounded-[18px]" />}
          <WhatItMeans />
          {hidden && <HiddenFrom companies={hidden} />}
        </Reveal>
      </div>
    </div>
  );
};
