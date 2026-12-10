"use client";

import { motion } from "motion/react";
import { DRAW } from "@/lib/motion";

export const HeroUnderline = function () {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 20"
      preserveAspectRatio="none"
      className="absolute -bottom-[0.16em] -left-[2%] h-[0.32em] w-[104%] overflow-visible"
    >
      <motion.path
        d="M4 14 C 80 4, 200 4, 296 12"
        fill="none"
        stroke="var(--highlight)"
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ ...DRAW, delay: 0.9 }}
      />
    </svg>
  );
};
