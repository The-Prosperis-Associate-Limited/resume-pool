import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { APIResponse } from "@/types/response";
import type { WorkspaceSummary } from "@/types/workspace";

export const useWorkspaceSummary = function () {
  const { data } = useGetData<APIResponse<WorkspaceSummary>>({
    url: API_ENDPOINTS.client.workspaceSummary,
    staleTime: 30_000,
    refetchInterval: 60_000,
    silentErrors: true,
  });

  return data?.data;
};
