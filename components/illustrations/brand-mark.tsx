import { useId } from "react";
import { cn } from "@/lib/utils";

// The CVplace pin holding a CV card, drawn from design/brand/cvplace-mark.svg.
export const BrandMark = function ({ className }: { className?: string }) {
  const id = useId();

  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden className={cn("size-9", className)}>
      <defs>
        <linearGradient id={id} x1="10" y1="4" x2="54" y2="61" gradientUnits="userSpaceOnUse">
          <stop stopColor="#14b8a6" />
          <stop offset=".55" stopColor="#0f766e" />
          <stop offset="1" stopColor="#134e4a" />
        </linearGradient>
      </defs>
      <path
        d="M32 61C29.6 58.6 9 40.6 9 26.5 9 13.5 19.3 4 32 4s23 9.5 23 22.5C55 40.6 34.4 58.6 32 61Z"
        fill={`url(#${id})`}
      />
      <rect x="20.5" y="13" width="23" height="27" rx="3.5" fill="#fff" />
      <circle cx="27" cy="20.5" r="3.2" fill="#0f766e" />
      <path d="M33 19h6M33 23h4M25 29.5h14M25 34h9.5" stroke="#0f766e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
};
