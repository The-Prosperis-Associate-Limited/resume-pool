"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { DRAW, DRAW_FILL } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { smoothPath, type Point } from "./chart-utils";

interface Props {
  values: number[];
  color?: string;
  className?: string;
  label?: string;
}

const W = 200;
const H = 40;

export const Sparkline = function ({ values, color = "var(--chart-1)", className, label }: Props) {
  const id = useId();
  if (values.length < 2) return <div className={cn("h-9.5", className)} />;

  const max = Math.max(...values);
  const min = Math.min(...values);
  const points: Point[] = values.map((value, i) => [
    i * (W / (values.length - 1)),
    H - 4 - ((value - min) / (max - min || 1)) * (H - 10),
  ]);
  const line = smoothPath(points);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("block h-9.5 w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-reveal`}>
          <motion.rect
            x={-4}
            y={-4}
            height={H + 8}
            initial={{ width: 0 }}
            animate={{ width: W + 8 }}
            transition={DRAW}
          />
        </clipPath>
      </defs>
      <motion.path
        d={`${line} L${W},${H} L0,${H} Z`}
        fill={`url(#${id})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={DRAW_FILL}
      />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        clipPath={`url(#${id}-reveal)`}
      />
    </svg>
  );
};
