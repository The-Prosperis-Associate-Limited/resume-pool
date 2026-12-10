import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { PublicPlan, PublicStats } from "@/types/public";
import type { APIResponse } from "@/types/response";

const OPTIONS = { skipAuth: true, silentErrors: true, staleTime: 10 * 60 * 1000, retry: false } as const;

export const usePublicData = function () {
  const { data: stats } = useGetData<APIResponse<PublicStats>>({ url: API_ENDPOINTS.public.stats, ...OPTIONS });
  const { data: plans } = useGetData<APIResponse<PublicPlan[]>>({ url: API_ENDPOINTS.public.plans, ...OPTIONS });
  const prices = (plans?.data ?? []).flatMap((plan) => (plan.available && plan.price !== null ? [plan.price] : []));

  return {
    reviewHours: stats?.data.review_target_hours ?? null,
    lowestPrice: prices.length ? Math.min(...prices) : null,
  };
};
