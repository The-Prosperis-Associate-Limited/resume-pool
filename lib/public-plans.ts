import type { PublicPlan } from "@/types/public";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8090/api";

export const fetchPublicPlans = async () => {
  const response = await fetch(`${API}/public/plans`);
  if (!response.ok) throw new Error("Plans unavailable");
  const plans = ((await response.json()) as { data: PublicPlan[] }).data;
  if (!plans.length) throw new Error("Plans unavailable");
  return plans;
};
