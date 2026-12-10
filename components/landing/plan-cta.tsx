"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useViewerRole } from "@/hooks/use-viewer-role";
import type { PublicPlan } from "@/types/public";

export const PlanCta = function ({ plan, dark }: { plan: PublicPlan; dark?: boolean }) {
  const role = useViewerRole();

  if (!plan.available) {
    return (
      <Button variant={dark ? "glass" : "outline"} disabled className="mt-auto w-full">
        Price coming soon
      </Button>
    );
  }

  const href = role === "CLIENT" ? "/dashboard/billing" : "/auth/signup?role=client";

  return (
    <Button asChild variant={dark ? "white" : "outline"} className="mt-auto w-full">
      <Link href={href}>Choose {plan.name}</Link>
    </Button>
  );
};
