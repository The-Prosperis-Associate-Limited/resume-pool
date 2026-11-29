"use client";

import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Quota } from "@/types/billing";

export const QuotaMeter = function ({ quota, tone = "light" }: { quota: Quota; tone?: "light" | "brand" }) {
  const share = quota.allowance ? quota.left / quota.allowance : 0;

  return (
    <div>
      <p className="flex items-baseline gap-1.5">
        <motion.b
          key={quota.left}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-extrabold tabular-nums"
        >
          {quota.left}
        </motion.b>
        <span className={cn("text-sm", tone === "brand" ? "text-teal-100/80" : "text-muted-foreground")}>
          of {quota.allowance} unlocks left today
        </span>
      </p>
      <div className={cn("mt-2 h-1.5 overflow-hidden rounded-full", tone === "brand" ? "bg-white/15" : "bg-slate-100")}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${share * 100}%` }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className={cn(
            "h-full rounded-full",
            share === 0 ? "bg-rose-400" : tone === "brand" ? "bg-teal-300" : "bg-primary",
          )}
        />
      </div>
    </div>
  );
};
