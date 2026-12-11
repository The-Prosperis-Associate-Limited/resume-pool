"use client";

import { motion } from "motion/react";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

export const DetailHero = function ({
  avatar,
  title,
  badge,
  sub,
  facts,
}: {
  avatar: React.ReactNode;
  title: React.ReactNode;
  badge?: React.ReactNode;
  sub?: React.ReactNode;
  facts: [string, React.ReactNode][];
}) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="bg-card overflow-hidden rounded-[22px] border shadow-sm"
    >
      <div className="from-brand-50 flex items-center gap-3.5 bg-linear-to-br to-white p-4 sm:p-6">
        {avatar}
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl font-extrabold tracking-[-0.03em] sm:text-2xl">
            <span className="min-w-0 break-words">{title}</span>
            {badge}
          </h1>
          {sub && <p className="text-muted-foreground mt-0.5 text-[13px] break-words">{sub}</p>}
        </div>
      </div>
      <dl className="grid grid-cols-2 border-t sm:grid-cols-4">
        {facts.map(([label, value], index) => (
          <div
            key={label}
            className={cn(
              "border-line-2 px-4 py-3 sm:px-6",
              index % 2 === 1 && "border-l",
              index >= 2 && "max-sm:border-t",
              index > 0 && "sm:border-l",
            )}
          >
            <dt className="text-muted-foreground text-[11.5px] font-semibold">{label}</dt>
            <dd className="mt-0.5 truncate text-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </motion.section>
  );
};

export const DETAIL_GRID = "grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]";
export const COLUMN = "grid grid-cols-[minmax(0,1fr)] content-start gap-5";
