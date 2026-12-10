"use client";

import { motion } from "motion/react";
import { GROW } from "@/lib/motion";

interface Props {
  rows: string[];
  columns: string[];
  values: number[][];
  ariaLabel: string;
  format?: (row: string, column: string, value: number) => string;
}

export const Heatmap = function ({ rows, columns, values, ariaLabel, format }: Props) {
  const max = Math.max(1, ...values.flat());

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="text-subtle grid items-center gap-1 text-[10.5px] font-semibold"
      style={{ gridTemplateColumns: `26px repeat(${columns.length}, minmax(0, 1fr))` }}
    >
      {rows.map((row, ri) => (
        <div key={row} className="contents">
          <span>{row}</span>
          {columns.map((column, ci) => {
            const value = values[ri]?.[ci] ?? 0;
            return (
              <motion.i
                key={column}
                title={format ? format(row, column, value) : `${row} ${column}: ${value}`}
                className="bg-primary aspect-[1.6] rounded-[4px]"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: Math.max(0.06, value / max), scale: 1 }}
                transition={{ ...GROW, duration: 0.5, delay: (ri * columns.length + ci) * 0.009 }}
              />
            );
          })}
        </div>
      ))}
      <span />
      {columns.map((column, ci) => (
        <span key={column} className="text-center">
          {ci % 3 === 0 ? column : ""}
        </span>
      ))}
    </div>
  );
};
