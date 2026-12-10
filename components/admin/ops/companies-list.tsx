"use client";

import { BadgeCheck, Building2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { ACCOUNT_STATUS, COMPANY_FILTERS } from "@/lib/admin-ops";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminCompany, CompanyFilter } from "@/types/admin-ops";
import type { PaginatedResponse } from "@/types/response";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { FilterChips, PageHeader, SearchBox, useDebouncedSearch, ListCard } from "./list-controls";

export const CompaniesList = function () {
  const [status, setStatus] = useState<CompanyFilter | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25" });
  if (status !== "ALL") params.set("status", status);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminCompany>>({
    url: `${API_ENDPOINTS.admin.companies}?${params}`,
    staleTime: 15 * 1000,
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Companies"
        description="Every client company, its plan and its team. Suspend one from its page."
      >
        <SearchBox value={typed} onChange={setTyped} placeholder="Name, domain or member email" />
      </PageHeader>

      <FilterChips
        options={COMPANY_FILTERS}
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState icon={Building2} title="No companies match" description="Try another filter or search." />
      ) : (
        <>
          <ListCard>
            <Stagger key={`${status}-${search}-${page}`} step={0.03} className="divide-y">
              {data.data.map((company) => (
                <StaggerItem key={company.id}>
                  <Link
                    href={`/admin/companies/${company.id}`}
                    className="hover:bg-page grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition-colors sm:grid-cols-[auto_minmax(0,1fr)_150px_auto] sm:px-5"
                  >
                    <span className="bg-page grid size-9 place-items-center rounded-xl border">
                      <Building2 className="text-ink-2 size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate font-bold">
                        <span className="truncate">{company.name}</span>
                        {company.verified_at && (
                          <BadgeCheck className="text-primary size-4 shrink-0" aria-label="Verified" />
                        )}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {company.verified_domain ?? "No verified domain"} · {company.members} member
                        {company.members === 1 ? "" : "s"} · {company.unlocks} unlock{company.unlocks === 1 ? "" : "s"}
                      </p>
                    </div>
                    <p className="text-muted-foreground hidden text-xs sm:block">
                      {company.current_plan
                        ? `${company.current_plan.plan_name} to ${formatDate(company.current_plan.ends_at, false)}`
                        : "No plan"}
                    </p>
                    {company.suspended_at ? (
                      <StatusBadge kind="custom" style={ACCOUNT_STATUS.SUSPENDED} />
                    ) : (
                      <StatusBadge
                        kind="custom"
                        style={
                          company.current_plan
                            ? {
                                label: company.current_plan.plan_name,
                                box: "bg-success-50 text-success",
                                dot: "bg-current",
                              }
                            : { label: "No plan", box: "bg-line-2 text-muted-foreground", dot: "bg-current" }
                        }
                      />
                    )}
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
