"use client";

import { Building2, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import type { BadgeStyle } from "@/components/shared/status-badge";
import { formatDateTime } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AccountErasureItem } from "@/types/admin-ops";
import type { PaginatedResponse } from "@/types/response";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { PageHeader, ListCard } from "./list-controls";

const SOURCE: Record<AccountErasureItem["source"], BadgeStyle> = {
  SELF: { label: "By the person", box: "bg-line-2 text-muted-foreground", dot: "bg-current" },
  ADMIN: { label: "By an admin", box: "bg-warn-50 text-warn", dot: "bg-current" },
};

const ErasureRow = function ({ erasure }: { erasure: AccountErasureItem }) {
  const candidate = erasure.role === "CANDIDATE";
  const Icon = candidate ? UserRound : Building2;

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-5">
      <span className="bg-page text-muted-foreground grid size-10 place-items-center rounded-full border">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">
          {candidate ? (
            <>
              Candidate <span className="font-mono">{erasure.public_ref ?? "never submitted"}</span>
            </>
          ) : (
            <>Client at {erasure.company_name ?? "no company"}</>
          )}
        </p>
        <p className="text-muted-foreground text-xs">
          {formatDateTime(erasure.erased_at)}
          {erasure.actor && (
            <>
              {" "}
              · <ShieldCheck className="inline size-3" /> {erasure.actor.name ?? erasure.actor.email}
            </>
          )}
        </p>
        {erasure.reason && <p className="text-ink-2 mt-1.5 text-sm whitespace-pre-line">{erasure.reason}</p>}
      </div>
      <StatusBadge
        kind="custom"
        style={SOURCE[erasure.source]}
        className="col-start-2 w-fit sm:col-start-3 sm:self-start"
      />
    </div>
  );
};

export const ErasuresList = function () {
  const [page, setPage] = useState(1);
  const { data } = useGetData<PaginatedResponse<AccountErasureItem>>({
    url: `${API_ENDPOINTS.admin.erasures}?page=${page}&limit=25`,
    staleTime: 15 * 1000,
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Deleted accounts"
        description="Every account erasure, by the person or by an admin. Names and emails are gone; only the reference, company and reason are kept."
      />

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState icon={Trash2} title="No accounts deleted" description="Erasures appear here as they happen." />
      ) : (
        <>
          <ListCard>
            <Stagger key={page} step={0.03} className="divide-y">
              {data.data.map((erasure) => (
                <StaggerItem key={erasure.id}>
                  <ErasureRow erasure={erasure} />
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
