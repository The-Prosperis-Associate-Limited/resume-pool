import { useBillingSummary } from "@/hooks/use-billing-summary";
import { useViewerRole } from "@/hooks/use-viewer-role";
import type { BillingSummary, Quota } from "@/types/billing";

export type UnlockGate =
  | { state: "loading" }
  | { state: "guest" }
  | { state: "other-role" }
  | { state: "no-plan"; summary: BillingSummary }
  | { state: "exhausted"; quota: Quota }
  | { state: "ready"; quota: Quota };

// What an unlock button may offer this viewer; the quota itself always comes from the server.
export const useUnlockGate = function (): UnlockGate {
  const role = useViewerRole();
  const { summary } = useBillingSummary({ enabled: role === "CLIENT" });

  if (role === undefined) return { state: "loading" };
  if (role === null) return { state: "guest" };
  if (role !== "CLIENT") return { state: "other-role" };
  if (!summary) return { state: "loading" };

  const quota = summary.plan_name ? summary.quota : null;

  if (!quota) return { state: "no-plan", summary };
  if (quota.left === 0) return { state: "exhausted", quota };
  return { state: "ready", quota };
};
