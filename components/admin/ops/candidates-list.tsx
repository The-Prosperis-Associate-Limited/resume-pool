"use client";

import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatRelative } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminCandidateItem } from "@/types/admin-ops";
import type { CandidateProfileStatus } from "@/types/auth";
import type { PaginatedResponse } from "@/types/response";
import { FilterChips, PageHeader, Pager, SearchBox, useDebouncedSearch } from "./list-controls";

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

export const Avatar = function ({
  name,
  photo,
  size = 36,
}: {
  name: string | null;
  photo: string | null;
  size?: number;
}) {
  const initials = (name ?? "?")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className="bg-brand-50 text-primary grid shrink-0 place-items-center rounded-full text-xs font-bold"
      style={{ width: size, height: size }}
    >
      {initials}
    </span>
  );
};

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
        <EmptyState title="No candidates match" description="Try another filter or search." />
      ) : (
        <>
          <Stagger key={`${status}-${search}-${page}`} step={0.03} className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
            {data.data.map((candidate) => (
              <StaggerItem key={candidate.public_ref}>
                <Link
                  href={`/admin/candidates/${candidate.public_ref}`}
                  className="hover:border-brand-600/40 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-white px-4 py-3 transition-colors"
                >
                  <Avatar name={candidate.name} photo={candidate.photo_url} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {candidate.name ?? candidate.email}{" "}
                      <span className="text-faint font-mono text-xs font-normal">{candidate.public_ref}</span>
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
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
};
