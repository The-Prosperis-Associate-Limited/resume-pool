import type { Plan } from "@/types/billing";

export interface PublicPool {
  live: number;
  states: number;
  new_this_week: number;
  trend: { day: string; count: number }[];
  popular_roles: { label: string; count: number }[];
}

export interface PublicStats {
  review_target_hours: number;
  pool: PublicPool | null;
}

export type PublicPlan = Plan;
