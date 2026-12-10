import { cn } from "@/lib/utils";
import type { CandidateProfileStatus } from "@/types/auth";

const STYLES: Record<CandidateProfileStatus, { label: string; box: string; dot: string }> = {
  UNSUBMITTED: { label: "Not live yet", box: "bg-warn-50 text-warn", dot: "bg-current" },
  PENDING: { label: "In review", box: "bg-warn-50 text-warn", dot: "bg-current animate-pulse" },
  LIVE: { label: "Live", box: "bg-success-50 text-success", dot: "bg-current animate-pulse" },
  REJECTED: { label: "Needs changes", box: "bg-danger-50 text-destructive", dot: "bg-current" },
  PAUSED: { label: "Paused", box: "bg-slate-100 text-slate-600", dot: "bg-current" },
  HIRED: { label: "Hired", box: "bg-violet-50 text-violet", dot: "bg-current" },
  REMOVED: { label: "Removed", box: "bg-line-2 text-faint", dot: "bg-current" },
};

interface Props {
  status: CandidateProfileStatus;
  className?: string;
}

export const StatusBadge = function ({ status, className }: Props) {
  const style = STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-full px-2.25 text-[11.5px] font-semibold whitespace-nowrap",
        style.box,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
};
