"use client";

import { Gauge, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, FLAG_STATUS, formatRelative } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AbuseFlag, AbuseFlagStatus } from "@/types/admin-ops";
import type { PaginatedResponse } from "@/types/response";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { FilterChips, PageHeader, SearchBox, useDebouncedSearch, ListCard } from "./list-controls";

const STATUSES: { value: AbuseFlagStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "ACTIONED", label: "Dealt with" },
  { value: "DISMISSED", label: "Dismissed" },
];

export const FlagRow = function ({ flag, onReview }: { flag: AbuseFlag; onReview?: (flag: AbuseFlag) => void }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 px-4 py-3.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-5">
      <span className="border-highlight/30 bg-warn-50 grid size-9 place-items-center rounded-xl border">
        <Gauge className="text-warn size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm">
          <Link href={`/admin/companies/${flag.company.id}`} className="font-bold hover:underline">
            {flag.company.name}
          </Link>{" "}
          · {flag.label}
        </p>
        <p className="text-muted-foreground text-xs">
          {flag.description} · seen <b className="tabular-nums">{flag.observed}</b> on {formatDate(flag.day, false)}
          {flag.review_note ? ` · ${flag.review_note}` : ""}
        </p>
      </div>
      <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
        <span className="text-subtle text-[11px]">{formatRelative(flag.updated_at)}</span>
        <StatusBadge kind="custom" style={FLAG_STATUS[flag.status]} />
        {onReview && flag.status === "OPEN" && (
          <Button size="sm" variant="outline" className="rounded-lg" onClick={() => onReview(flag)}>
            Review
          </Button>
        )}
      </div>
    </div>
  );
};

export const AbuseList = function () {
  const { user } = useSession();
  const [status, setStatus] = useState<AbuseFlagStatus>("OPEN");
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<AbuseFlag | null>(null);
  const [note, setNote] = useState("");
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", status });
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AbuseFlag>>({
    url: `${API_ENDPOINTS.admin.abuse}?${params}`,
    staleTime: 15 * 1000,
  });

  const review = useSubmitData<{ outcome: "DISMISSED" | "ACTIONED"; note?: string }>({
    url: reviewing ? API_ENDPOINTS.admin.reviewFlag(reviewing.id) : "",
    onSuccessMessage: "Flag reviewed",
    onSuccess: () => {
      setReviewing(null);
      setNote("");
    },
  });
  const allowed = canWrite(user, "abuse");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Abuse watch"
        description="Companies unlocking, downloading or messaging at an unusual rate. Open the company to suspend it if it's scraping."
      >
        <SearchBox value={typed} onChange={setTyped} placeholder="Company name" />
      </PageHeader>

      <FilterChips
        options={STATUSES}
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={status === "OPEN" ? "Nothing unusual" : "Nothing here"}
          description={
            status === "OPEN"
              ? "No company has crossed a threshold. Flags appear here the moment one does."
              : "Try another filter."
          }
        />
      ) : (
        <>
          <ListCard>
            <Stagger key={`${status}-${search}-${page}`} step={0.03} className="divide-y">
              {data.data.map((flag) => (
                <StaggerItem key={flag.id}>
                  <FlagRow flag={flag} onReview={allowed ? setReviewing : undefined} />
                </StaggerItem>
              ))}
            </Stagger>
          </ListCard>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}

      <AppDialog
        isOpen={!!reviewing}
        onOpenChange={(open) => {
          if (!open) {
            setReviewing(null);
            setNote("");
          }
        }}
        title={reviewing ? `${reviewing.company.name}: ${reviewing.label}` : ""}
        description="Close the flag without suspending. To suspend, open the company instead; that closes its open flags too."
        isSubmitting={review.isPending}
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="What you found (optional)"
            aria-label="Note"
            className="bg-page focus:border-primary rounded-xl border px-3 py-2 text-sm outline-none"
          />
          <div className="flex flex-wrap justify-end gap-2">
            {reviewing && (
              <Button asChild variant="ghost" className="rounded-xl">
                <Link href={`/admin/companies/${reviewing.company.id}`}>Open company</Link>
              </Button>
            )}
            <Button
              variant="outline"
              className="rounded-xl"
              disabled={review.isPending}
              onClick={() => review.mutate({ outcome: "DISMISSED", ...(note.trim() && { note: note.trim() }) })}
            >
              Dismiss
            </Button>
            <Button
              className="rounded-xl"
              isLoading={review.isPending}
              onClick={() => review.mutate({ outcome: "ACTIONED", ...(note.trim() && { note: note.trim() }) })}
            >
              Mark dealt with
            </Button>
          </div>
        </div>
      </AppDialog>
    </div>
  );
};
