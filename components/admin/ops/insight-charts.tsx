"use client";

import { Meter } from "@/components/charts/meter";
import { formatCount } from "@/lib/dashboard";

export const RankBars = function ({
  rows,
  emptyText,
}: {
  rows: { label: string; count: number }[];
  emptyText: string;
}) {
  const max = Math.max(...rows.map((row) => row.count), 1);

  if (!rows.length) return <p className="text-muted-foreground text-sm">{emptyText}</p>;

  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {rows.map((row, index) => (
        <li key={row.label} className="grid gap-1.5">
          <div className="flex justify-between gap-3 text-[13px]">
            <span className="truncate font-semibold">{row.label}</span>
            <b className="tabular-nums">{formatCount(row.count)}</b>
          </div>
          <Meter value={(row.count / max) * 100} delay={index * 0.04} label={`${row.label}: ${row.count}`} />
        </li>
      ))}
    </ul>
  );
};
