"use client";

import { motion } from "motion/react";
import { GROW } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  delay?: number;
  label?: string;
  className?: string;
  fillClassName?: string;
}

export const Meter = function ({ value, delay = 0, label, className, fillClassName }: Props) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="meter"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("bg-line-2 h-1.5 overflow-hidden rounded-full", className)}
    >
      <motion.div
        className={cn("bg-primary h-full origin-left rounded-full", fillClassName)}
        style={{ width: `${clamped}%` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ ...GROW, delay: 0.2 + delay }}
      />
    </div>
  );
};
