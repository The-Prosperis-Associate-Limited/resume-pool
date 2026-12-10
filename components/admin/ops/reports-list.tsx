"use client";

import { FileWarning, MessageSquareWarning, Flag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { formatRelative, REPORT_STATUS } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminReport, ReportKind, ReportStatus } from "@/types/admin-ops";
import type { PaginatedResponse } from "@/types/response";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { FilterChips, PageHeader, SearchBox, useDebouncedSearch, ListCard } from "./list-controls";

const STATUSES: { value: ReportStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "VALID", label: "Upheld" },
  { value: "DISMISSED", label: "Dismissed" },
];

const KINDS: { value: ReportKind | "ALL"; label: string }[] = [
  { value: "ALL", label: "All reports" },
  { value: "CV", label: "CVs" },
  { value: "THREAD", label: "Conversations" },
];

export const ReportSubject = function ({ report }: { report: AdminReport }) {
  return report.kind === "THREAD" ? (
    <>
      {report.candidate?.public_ref ?? "A candidate"} reported <b>{report.company?.name ?? "a company"}</b>
    </>
  ) : (
    <>
      {report.reporter?.company?.name ?? "A company"} reported{" "}
      <b>{report.candidate?.public_ref ?? "a deleted profile"}</b>
    </>
  );
};

export const ReportsList = function () {
  const [status, setStatus] = useState<ReportStatus>("OPEN");
  const [kind, setKind] = useState<ReportKind | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25", status });
  if (kind !== "ALL") params.set("kind", kind);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminReport>>({
    url: `${API_ENDPOINTS.admin.reports}?${params}`,
    staleTime: 15 * 1000,
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Reports"
        description="CVs clients say don't match the person, and conversations candidates flagged. Oldest open first."
      >
        <SearchBox value={typed} onChange={setTyped} placeholder="RP reference, company or email" />
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <FilterChips
          options={STATUSES}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <FilterChips
          options={KINDS}
          value={kind}
          onChange={(value) => {
            setKind(value);
            setPage(1);
          }}
        />
      </div>

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState
          icon={Flag}
          title={status === "OPEN" ? "No open reports" : "Nothing matches"}
          description={
            status === "OPEN" ? "When a client or candidate reports something, it lands here." : "Try another filter."
          }
        />
      ) : (
        <>
          <ListCard>
            <Stagger key={`${status}-${kind}-${search}-${page}`} step={0.03} className="divide-y">
              {data.data.map((report) => {
                const Icon = report.kind === "THREAD" ? MessageSquareWarning : FileWarning;
                return (
                  <StaggerItem key={report.id}>
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="hover:bg-page grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition-colors sm:px-5"
                    >
                      <span className="bg-page grid size-9 place-items-center rounded-xl border">
                        <Icon className="text-ink-2 size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm">
                          <ReportSubject report={report} />
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {report.reason_label}
                          {report.details ? ` · ${report.details}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
                        <span className="text-subtle text-[11px]">{formatRelative(report.created_at)}</span>
                      </div>
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </ListCard>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};
