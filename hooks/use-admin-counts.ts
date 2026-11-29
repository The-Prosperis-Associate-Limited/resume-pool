import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminCounts } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";

export const useAdminCounts = function (shouldFetch = true) {
  const { data } = useGetData<APIResponse<AdminCounts>>({
    url: API_ENDPOINTS.admin.counts,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
    silentErrors: true,
    shouldFetch,
  });

  return data?.data;
};
