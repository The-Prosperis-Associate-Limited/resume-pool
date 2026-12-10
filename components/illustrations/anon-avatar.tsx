import { useId } from "react";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  tone?: "light" | "dark";
}

// The anonymity cue: a striped tile with a lock. Only anonymised candidates use it.
export const AnonAvatar = function ({ className, tone = "light" }: Props) {
  const id = useId();
  const dark = tone === "dark";

  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={cn("size-10 shrink-0 overflow-visible", className)}>
      <defs>
        <pattern id={`${id}-s`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={dark ? "white" : "var(--line-2)"} fillOpacity={dark ? ".08" : "1"} />
          <rect width="3.5" height="7" fill={dark ? "white" : "var(--border)"} fillOpacity={dark ? ".16" : "1"} />
        </pattern>
      </defs>
      <rect
        x="0.5"
        y="0.5"
        width="36"
        height="36"
        rx="11"
        fill={`url(#${id}-s)`}
        stroke={dark ? "white" : "var(--border)"}
        strokeOpacity={dark ? ".14" : "1"}
      />
      <rect
        x="24"
        y="24"
        width="17"
        height="17"
        rx="5.5"
        fill="var(--foreground)"
        stroke={dark ? "var(--brand-900)" : "white"}
        strokeWidth="2"
      />
      <rect x="28.6" y="31.4" width="7.8" height="5.6" rx="1.3" fill="white" />
      <path d="M30.2 31.4v-1.6a2.3 2.3 0 0 1 4.6 0v1.6" stroke="white" strokeWidth="1.5" />
    </svg>
  );
};
