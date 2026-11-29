import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { BillingSummary } from "@/types/billing";
import type { APIResponse } from "@/types/response";

export const useBillingSummary = function ({ enabled = true }: { enabled?: boolean } = {}) {
  const { data, error } = useGetData<APIResponse<BillingSummary>>({
    url: API_ENDPOINTS.client.billingSummary,
    shouldFetch: enabled,
    staleTime: 15 * 1000,
    refetchInterval: 60 * 1000,
    silentErrors: true,
  });

  return { summary: data?.data, error };
};
