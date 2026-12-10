"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeUp, GROW } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AdminCounts } from "@/types/admin-ops";

const hours = (value: number) => (value < 10 ? `${value.toFixed(1)}h` : `${Math.round(value)}h`);

export const ReviewTurnaroundCard = function ({
  counts,
  onNavigate,
}: {
  counts: AdminCounts | undefined;
  onNavigate?: () => void;
}) {
  if (!counts) return <Skeleton className="h-27 rounded-[14px] bg-white/6" />;

  const { median_hours: median, target_hours: target, days, decided } = counts.review_turnaround;
  const over = median !== null && median > target;
  const share = median === null ? 0 : Math.min(1, median / target);

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <Link
        href="/admin/reviews"
        onClick={onNavigate}
        className="block rounded-[14px] border border-white/7 bg-white/4 p-3.5 transition-colors hover:bg-white/7"
      >
        <p className="flex items-center justify-between text-xs">
          <b className="text-slate-200">Review turnaround</b>
          <span className={cn("font-bold", over ? "text-highlight" : "text-brand-300")}>
            {median === null ? "No data" : over ? "Over target" : "On target"}
          </span>
        </p>
        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-extrabold tracking-[-0.03em] text-white">
            {median === null ? "–" : hours(median)}
          </span>
          <span className="text-xs text-slate-500">
            median · {decided} in {days} days · target {target}h
          </span>
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
          <motion.div
            className={cn(
              "h-full origin-left rounded-full",
              over ? "bg-highlight" : "from-brand-500 to-primary bg-linear-to-r",
            )}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: share }}
            transition={{ ...GROW, delay: 0.2 }}
          />
        </div>
      </Link>
    </motion.div>
  );
};
