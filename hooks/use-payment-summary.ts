import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminPaymentSummary } from "@/types/billing";
import type { APIResponse } from "@/types/response";

export const usePaymentSummary = function () {
  const { data } = useGetData<APIResponse<AdminPaymentSummary>>({
    url: API_ENDPOINTS.admin.paymentSummary,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
    silentErrors: true,
  });

  return data?.data;
};
