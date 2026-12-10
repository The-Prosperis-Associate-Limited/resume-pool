import { cn } from "@/lib/utils";

interface Props {
  title: string;
  rows: { name: string; color: string; value: string }[];
  left: number;
  top?: number;
  visible: boolean;
}

export const ChartTooltip = function ({ title, rows, left, top = 0, visible }: Props) {
  return (
    <div
      role="presentation"
      style={{ left: `${left}%`, top }}
      className={cn(
        "bg-foreground shadow-card pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[110%] rounded-[10px] px-2.5 py-2 text-xs whitespace-nowrap text-white transition-opacity duration-150",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <p className="mb-0.5 text-[11px] font-semibold text-slate-400">{title}</p>
      {rows.map((row) => (
        <p key={row.name} className="flex items-center gap-1.5">
          <i className="inline-block size-2 rounded-[3px]" style={{ background: row.color }} />
          {row.name} <b className="ml-auto pl-2 tabular-nums">{row.value}</b>
        </p>
      ))}
    </div>
  );
};
