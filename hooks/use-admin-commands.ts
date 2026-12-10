"use client";

import { Building2, Receipt, UserRound } from "lucide-react";
import type { CommandGroup, CommandItem } from "@/components/layout/command-menu";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminSearchResult } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";

const REF = /^rp-\d{3,}$/i;

export const useAdminCommands = function (query: string) {
  const settled = useDebouncedValue(query.trim());
  const ready = settled.length >= 2;
  const { data, isFetching } = useGetData<APIResponse<AdminSearchResult>>({
    url: API_ENDPOINTS.admin.search(settled),
    shouldFetch: ready,
    staleTime: 30_000,
    silentErrors: true,
  });
  const result = ready ? data?.data : undefined;

  const candidates: CommandItem[] = (result?.candidates ?? []).map((candidate) => ({
    id: `c-${candidate.public_ref}`,
    label: candidate.name ? `${candidate.public_ref} · ${candidate.name}` : candidate.public_ref,
    hint: candidate.headline ?? undefined,
    icon: UserRound,
    href: `/admin/candidates/${candidate.public_ref}`,
  }));
  const direct = query.trim().toUpperCase();
  if (REF.test(direct) && !candidates.some((item) => item.id === `c-${direct}`)) {
    candidates.unshift({
      id: `c-${direct}`,
      label: `Open ${direct}`,
      icon: UserRound,
      href: `/admin/candidates/${direct}`,
    });
  }

  const groups: CommandGroup[] = [
    { heading: "Candidates", items: candidates },
    {
      heading: "Companies",
      items: (result?.companies ?? []).map((company) => ({
        id: `co-${company.id}`,
        label: company.name,
        hint: company.suspended ? "Suspended" : company.verified ? "Verified" : "Not verified",
        icon: Building2,
        href: `/admin/companies/${company.id}`,
      })),
    },
    {
      heading: "Subscriptions",
      items: (result?.subscriptions ?? []).map((subscription) => ({
        id: `s-${subscription.reference}`,
        label: subscription.reference,
        hint: subscription.company_name,
        icon: Receipt,
        href: `/admin/subscriptions/${subscription.reference}`,
      })),
    },
  ];

  return { groups, isFetching: ready && isFetching };
};
