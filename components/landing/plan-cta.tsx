"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useViewerRole } from "@/hooks/use-viewer-role";
import type { PublicPlan } from "@/types/public";

export const PlanCta = function ({ plan }: { plan: PublicPlan }) {
  const role = useViewerRole();

  if (!plan.available) {
    return (
      <Button variant="outline" disabled className="mt-auto h-11 w-full rounded-xl">
        Price coming soon
      </Button>
    );
  }

  const href = role === "CLIENT" ? "/dashboard/billing" : "/auth/signup?role=client";

  return (
    <Button
      asChild
      variant="outline"
      className="hover:border-primary hover:text-primary mt-auto h-11 w-full rounded-xl"
    >
      <Link href={href}>Choose {plan.name}</Link>
    </Button>
  );
};
