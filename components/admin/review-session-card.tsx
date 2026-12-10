"use client";

import { motion } from "motion/react";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useReviewSummary } from "@/hooks/use-review-summary";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { fadeUp, GROW } from "@/lib/motion";
import type { ReviewSession } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";

const duration = (seconds: number) =>
  seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;

export const ReviewSessionCard = function () {
  const summary = useReviewSummary();
  const { data } = useGetData<APIResponse<ReviewSession>>({
    url: API_ENDPOINTS.admin.reviewSession,
    staleTime: 30 * 1000,
    silentErrors: true,
  });
  const session = data?.data;

  if (!session) return <Skeleton className="h-27 rounded-[14px] bg-white/6" />;

  const waiting = summary?.waiting ?? 0;
  const share = session.decided + waiting ? session.decided / (session.decided + waiting) : 0;

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="rounded-[14px] border border-white/7 bg-white/4 p-3.5"
    >
      <p className="flex items-center justify-between text-xs">
        <b className="text-white/85">Your session today</b>
        <span className="text-brand-300 font-bold">{session.decided} done</span>
      </p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="text-2xl font-extrabold tracking-[-0.03em] text-white">
          {session.median_seconds === null ? "–" : duration(session.median_seconds)}
        </span>
        <span className="text-xs text-white/45">
          {session.median_seconds === null ? "per CV once you've done two" : "median per CV"}
        </span>
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8"
        role="img"
        aria-label={`${session.decided} decided, ${waiting} still waiting`}
      >
        <motion.div
          className="from-brand-500 to-primary h-full origin-left rounded-full bg-linear-to-r"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: share }}
          transition={{ ...GROW, delay: 0.2 }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-white/45">
        {session.approved} approved · {session.rejected} sent back · {waiting} waiting
      </p>
    </motion.div>
  );
};
