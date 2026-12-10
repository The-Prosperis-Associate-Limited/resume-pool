"use client";

import { Bookmark, ChevronRight, FileText, MessageSquare, PartyPopper, Search, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageAction } from "@/components/workspace/candidate-actions";
import { useGetData } from "@/hooks/use-get-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { UnlockedListItem, UnlockedListResponse, UnlockedScope } from "@/types/billing";

const Signal = function ({
  icon: Icon,
  children,
  tone = "plain",
}: {
  icon: typeof Bookmark;
  children: React.ReactNode;
  tone?: "plain" | "violet";
}) {
  return (
    <span
      className={
        tone === "violet"
          ? "text-violet inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold"
          : "bg-line-2 text-ink-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
      }
    >
      <Icon className="size-3" /> {children}
    </span>
  );
};

const Row = function ({ entry }: { entry: UnlockedListItem }) {
  const href = `/dashboard/unlocked/${entry.public_ref}`;
  const firstName = entry.name.split(" ")[0] || entry.public_ref;

  return (
    <div className="hover:bg-page/70 relative flex flex-wrap items-center gap-x-3.5 gap-y-2.5 px-4 py-3.5 transition-colors sm:flex-nowrap sm:px-5">
      <InitialsAvatar name={entry.name || entry.public_ref} src={entry.photo_url} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <Link href={href} className="truncate text-[14.5px] font-bold after:absolute after:inset-0">
            {entry.name || entry.public_ref}
          </Link>
          {entry.status !== "LIVE" && <StatusBadge status={entry.status} />}
        </p>
        <p className="text-muted-foreground truncate text-[13px]">
          {[entry.headline, entry.location].filter(Boolean).join(" · ")}
        </p>
        <p className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-ink-2 font-medium">
            {entry.public_ref} · Unlocked {formatDate(entry.unlocked_at)}
            {entry.unlocked_by_you ? " by you" : entry.unlocked_by ? ` by ${entry.unlocked_by}` : ""}
          </span>
          {entry.shortlists > 0 && (
            <Signal icon={Bookmark}>
              {entry.shortlists} shortlist{entry.shortlists === 1 ? "" : "s"}
            </Signal>
          )}
          {entry.thread_id && <Signal icon={MessageSquare}>In conversation</Signal>}
          {entry.hire_status === "CONFIRMED" && (
            <Signal icon={PartyPopper} tone="violet">
              Hired
            </Signal>
          )}
          {entry.hire_status === "PENDING" && (
            <Signal icon={PartyPopper} tone="violet">
              Hire awaiting their reply
            </Signal>
          )}
        </p>
      </div>
      <div className="relative z-10 ml-auto flex shrink-0 items-center gap-1.5 max-sm:w-full max-sm:pl-[52px]">
        {entry.status !== "REMOVED" && (
          <MessageAction publicRef={entry.public_ref} firstName={firstName} threadId={entry.thread_id} compact />
        )}
        <Button asChild variant="outline" size="sm">
          <Link href={href}>
            <FileText /> Open CV
          </Link>
        </Button>
        <ChevronRight className="text-subtle hidden size-4 sm:block" />
      </div>
    </div>
  );
};

export const UnlockedList = function () {
  const [query, setQuery] = useState("");
  const [applied, setApplied] = useState("");
  const [scope, setScope] = useState<UnlockedScope>("all");
  const [page, setPage] = useState(1);
  const { data } = useGetData<UnlockedListResponse>({
    url: API_ENDPOINTS.client.unlockedList({ page, q: applied, by: scope }),
    staleTime: 0,
    keepPrevious: true,
  });

  const clear = () => {
    setQuery("");
    setApplied("");
    setPage(1);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Unlocked CVs"
        description="Every CV your team has unlocked. They stay yours after your plan ends, and reopening one never uses an unlock."
      >
        <Button asChild>
          <Link href="/dashboard/search">
            <Search /> Find more talent
          </Link>
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AppTabs<UnlockedScope>
          value={scope}
          onValueChange={(next) => {
            setScope(next);
            setPage(1);
          }}
          tabs={[
            { value: "all", label: "Whole team", count: data?.counts.all },
            { value: "me", label: "Unlocked by you", count: data?.counts.mine },
          ]}
        />
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setApplied(query.trim());
          }}
          className="focus-within:border-primary focus-within:ring-primary/12 flex h-10.5 w-full items-center gap-2 rounded-[12px] border bg-white px-3 shadow-xs transition-shadow focus-within:ring-4 sm:w-80"
        >
          <Search className="text-subtle size-4 shrink-0" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, role or RP reference"
            aria-label="Search unlocked CVs"
            className="placeholder:text-subtle min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={clear} className="text-subtle hover:text-ink-2">
              <X className="size-4" />
            </button>
          )}
        </form>
      </div>

      {!data ? (
        <Card className="gap-0 p-0">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-3.5 border-b px-5 py-4 last:border-b-0">
              <Skeleton className="size-9.5 rounded-[12px]" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-72 max-w-full" />
              </div>
            </div>
          ))}
        </Card>
      ) : data.data.length === 0 ? (
        <EmptyState
          art={<UnlockedCvArt className="h-24 w-32" />}
          title={
            applied
              ? "No unlocked CV matches that"
              : scope === "me"
                ? "You haven't unlocked a CV yet"
                : "No CVs unlocked yet"
          }
          description={
            applied
              ? "Try a name, a role or an RP reference."
              : "Find someone in the pool and unlock their CV. It shows here for your whole team."
          }
          action={
            applied ? (
              <Button variant="outline" onClick={clear}>
                Clear search
              </Button>
            ) : (
              <Button asChild>
                <Link href="/dashboard/search">Search talent</Link>
              </Button>
            )
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <Stagger
            key={`${scope}-${applied}-${page}`}
            step={0.035}
            className="divide-line-2 grid grid-cols-[minmax(0,1fr)] divide-y"
          >
            {data.data.map((entry) => (
              <StaggerItem key={entry.public_ref}>
                <Row entry={entry} />
              </StaggerItem>
            ))}
          </Stagger>
        </Card>
      )}

      {data && (
        <Pagination page={data.page} totalPages={data.totalPages} total={data.total} noun="CV" onPageChange={setPage} />
      )}
    </div>
  );
};
