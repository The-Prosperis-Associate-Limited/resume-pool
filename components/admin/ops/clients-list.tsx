"use client";

import { Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ACCOUNT_STATUS, canWrite, formatRelative } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminClientItem } from "@/types/admin-ops";
import type { PaginatedResponse } from "@/types/response";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { PageHeader, SearchBox, useDebouncedSearch, ListCard } from "./list-controls";
import { ReasonDialog } from "./reason-dialog";

const EraseClientDialog = function ({ client, onClose }: { client: AdminClientItem; onClose: () => void }) {
  const erase = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.client(client.id),
    method: "delete",
    getBody: (body) => ({ data: body }),
    onSuccessMessage: "Account deleted. They have been emailed.",
    onSuccess: onClose,
  });
  const owner = client.company_role === "OWNER";

  return (
    <ReasonDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title={`Delete ${client.name ?? client.email}'s account?`}
      description={
        <>
          For an erasure request that reached support. Their name, contact details, saved searches and sign-in are
          deleted for good, and they are emailed. The company keeps its plans, payment records and unlocks.
          {owner && " They own their company, so if it has other members the longest-standing one becomes the owner."}
        </>
      }
      label="Reason for the log"
      placeholder="e.g. Asked by email on 30 Nov to delete their account; they've left the company."
      confirmLabel="Delete account"
      destructive
      isSubmitting={erase.isPending}
      onConfirm={(reason) => erase.mutate({ reason })}
    />
  );
};

export const ClientsList = function () {
  const { user } = useSession();
  const allowed = canWrite(user, "companies");
  const [erasing, setErasing] = useState<AdminClientItem | null>(null);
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
        <EmptyState icon={Users} title="No clients match" description="Try another search." />
      ) : (
        <>
          <ListCard>
            <Stagger key={`${search}-${page}`} step={0.03} className="divide-y">
              {data.data.map((client) => (
                <StaggerItem key={client.id}>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-3 sm:px-5">
                    <InitialsAvatar name={client.name ?? client.email} size="md" round />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {client.name ?? client.email}{" "}
                        <span className="text-subtle text-xs font-normal">
                          {client.company_role === "OWNER" ? "Owner" : "Member"}
                          {client.sign_in === "GOOGLE" ? " · Google" : ""}
                          {client.email_verified ? "" : " · unverified email"}
                        </span>
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {client.email} ·{" "}
                        {client.company ? (
                          <Link
                            href={`/admin/companies/${client.company.id}`}
                            className="font-semibold hover:underline"
                          >
                            {client.company.name}
                          </Link>
                        ) : (
                          "No company yet"
                        )}{" "}
                        · last in {formatRelative(client.last_login)}
                      </p>
                    </div>
                    <StatusBadge kind="custom" style={ACCOUNT_STATUS[client.account_status]} />
                    {allowed ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive rounded-lg"
                        aria-label={`Delete ${client.name ?? client.email}'s account`}
                        onClick={() => setErasing(client)}
                      >
                        <Trash2 />
                      </Button>
                    ) : (
                      <span />
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </ListCard>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}
      {erasing && <EraseClientDialog client={erasing} onClose={() => setErasing(null)} />}
    </div>
  );
};
