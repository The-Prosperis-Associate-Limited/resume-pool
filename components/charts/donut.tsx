"use client";

import { motion } from "motion/react";
import { GROW } from "@/lib/motion";

export interface DonutSegment {
  name: string;
  value: number;
  color: string;
}

interface Props {
  segments: DonutSegment[];
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
  ariaLabel: string;
}

export const Donut = function ({ segments, size = 156, stroke = 20, children, ariaLabel }: Props) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const lengths = segments.map((segment) => (segment.value / total) * circumference);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, length) => sum + length, 0));

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-2)" strokeWidth={stroke} />
        {segments.map((segment, i) => {
          const length = lengths[i];
          const start = starts[i];
          return (
            <motion.circle
              key={segment.name}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={segment.color}
              strokeWidth={stroke}
              strokeDashoffset={-start}
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: `${length} ${circumference}` }}
              transition={{ ...GROW, duration: 1.1, delay: 0.2 + i * 0.12 }}
            >
              <title>{`${segment.name}: ${segment.value}`}</title>
            </motion.circle>
          );
        })}
      </svg>
      {children && <div className="absolute text-center leading-tight">{children}</div>}
    </div>
  );
};
