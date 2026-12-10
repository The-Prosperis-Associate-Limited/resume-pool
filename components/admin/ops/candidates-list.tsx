"use client";

import { UserSearch } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatRelative } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminCandidateItem } from "@/types/admin-ops";
import type { CandidateProfileStatus } from "@/types/auth";
import type { PaginatedResponse } from "@/types/response";
import { Pagination } from "@/components/shared/pagination";
import { FilterChips, PageHeader, SearchBox, useDebouncedSearch, ListCard } from "./list-controls";

const STATUSES: { value: CandidateProfileStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "LIVE", label: "Live" },
  { value: "PENDING", label: "In review" },
  { value: "REJECTED", label: "Needs changes" },
  { value: "PAUSED", label: "Paused" },
  { value: "HIRED", label: "Hired" },
  { value: "REMOVED", label: "Removed" },
  { value: "UNSUBMITTED", label: "Not submitted" },
];

export const CandidatesList = function () {
  const [status, setStatus] = useState<CandidateProfileStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25" });
  if (status !== "ALL") params.set("status", status);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminCandidateItem>>({
    url: `${API_ENDPOINTS.admin.candidates}?${params}`,
    staleTime: 15 * 1000,
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader title="Candidates" description="Everyone who has listed, or started listing, a CV.">
        <SearchBox value={typed} onChange={setTyped} placeholder="Name, email or RP reference" />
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
        <EmptyState icon={UserSearch} title="No candidates match" description="Try another filter or search." />
      ) : (
        <>
          <ListCard>
            <Stagger key={`${status}-${search}-${page}`} step={0.03} className="divide-y">
              {data.data.map((candidate) => (
                <StaggerItem key={candidate.public_ref}>
                  <Link
                    href={`/admin/candidates/${candidate.public_ref}`}
                    className="hover:bg-page grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors sm:px-5"
                  >
                    <InitialsAvatar
                      name={candidate.name ?? candidate.email}
                      src={candidate.photo_url}
                      size="md"
                      round
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {candidate.name ?? candidate.email}{" "}
                        <span className="text-subtle font-mono text-xs font-normal">{candidate.public_ref}</span>
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {[candidate.headline, candidate.location].filter(Boolean).join(" · ") || candidate.email} ·{" "}
                        {candidate.unlocks} unlock
                        {candidate.unlocks === 1 ? "" : "s"} · active {formatRelative(candidate.last_active_at)}
                      </p>
                    </div>
                    <StatusBadge status={candidate.status} />
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </ListCard>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};
