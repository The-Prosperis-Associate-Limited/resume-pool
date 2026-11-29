"use client";

import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { ACCOUNT_STATUS, formatRelative } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminClientItem } from "@/types/admin-ops";
import type { PaginatedResponse } from "@/types/response";
import { Avatar } from "./candidates-list";
import { PageHeader, Pager, Pill, SearchBox, useDebouncedSearch } from "./list-controls";

export const ClientsList = function () {
  const [page, setPage] = useState(1);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "25" });
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminClientItem>>({
    url: `${API_ENDPOINTS.admin.clients}?${params}`,
    staleTime: 15 * 1000,
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Clients"
        description="Every person signed in on a company's seat. Suspensions are per company."
      >
        <SearchBox value={typed} onChange={setTyped} placeholder="Name, email or company" />
      </PageHeader>

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState title="No clients match" description="Try another search." />
      ) : (
        <>
          <Stagger key={`${search}-${page}`} step={0.03} className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
            {data.data.map((client) => (
              <StaggerItem key={client.id}>
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-white px-4 py-3">
                  <Avatar name={client.name} photo={null} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {client.name ?? client.email}{" "}
                      <span className="text-faint text-xs font-normal">
                        {client.company_role === "OWNER" ? "Owner" : "Member"}
                        {client.sign_in === "GOOGLE" ? " · Google" : ""}
                        {client.email_verified ? "" : " · unverified email"}
                      </span>
                    </p>
                    <p className="text-muted-foreground truncate text-xs">
                      {client.email} ·{" "}
                      {client.company ? (
                        <Link href={`/admin/companies/${client.company.id}`} className="font-semibold hover:underline">
                          {client.company.name}
                        </Link>
                      ) : (
                        "No company yet"
                      )}{" "}
                      · last in {formatRelative(client.last_login)}
                    </p>
                  </div>
                  <Pill style={ACCOUNT_STATUS[client.account_status]} />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
};
