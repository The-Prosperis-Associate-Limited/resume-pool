"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { DRAW } from "@/lib/motion";

const SCAN = { y: [0, 52, 0], transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const } };

export const ReviewArt = function () {
  return (
    <svg viewBox="0 0 220 130" aria-hidden className="h-full w-auto overflow-visible">
      <rect x="20" y="6" width="96" height="118" rx="10" fill="white" stroke="var(--brand-100)" strokeWidth="2" />
      <rect x="34" y="22" width="40" height="8" rx="4" fill="var(--primary)" />
      {[40, 54, 68, 82].map((y, i) => (
        <rect key={y} x="34" y={y} width={[66, 56, 62, 44][i]} height="6" rx="3" fill="var(--border)" />
      ))}
      <motion.g animate={SCAN}>
        <rect x="14" y="10" width="108" height="14" fill="var(--brand-500)" fillOpacity=".08" />
        <rect x="14" y="16" width="108" height="3" rx="1.5" fill="var(--brand-500)" fillOpacity=".7" />
      </motion.g>
      <circle cx="150" cy="78" r="34" fill="var(--primary)" />
      <motion.path
        d="M135 78l10 10 20-20"
        fill="none"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ ...DRAW, delay: 0.6 }}
      />
      <circle cx="196" cy="34" r="6" fill="var(--highlight)" />
    </svg>
  );
};

export const AnonymityArt = function () {
  const id = useId();

  return (
    <svg viewBox="0 0 170 130" aria-hidden className="h-full w-auto overflow-visible">
      <defs>
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill="var(--line-2)" />
          <rect width="5" height="10" fill="var(--border)" />
        </pattern>
      </defs>
      <rect x="10" y="20" width="150" height="90" rx="16" fill="var(--page)" stroke="var(--border)" />
      <rect x="24" y="36" width="46" height="46" rx="14" fill={`url(#${id})`} />
      <rect x="56" y="68" width="20" height="20" rx="6" fill="var(--foreground)" stroke="white" strokeWidth="2" />
      <rect x="61.5" y="77" width="9" height="7" rx="1.5" fill="white" />
      <path d="M63 77v-2.5a3 3 0 0 1 6 0V77" stroke="white" strokeWidth="1.6" fill="none" />
      <rect x="86" y="42" width="58" height="8" rx="4" fill="var(--foreground)" />
      {[58, 72].map((y, i) => (
        <motion.rect
          key={y}
          x="86"
          y={y}
          width={[44, 52][i]}
          height="6"
          rx="3"
          fill="var(--faint)"
          animate={{ opacity: [0.35, 0.8, 0.35] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
    </svg>
  );
};

export const HideArt = function () {
  return (
    <svg viewBox="0 0 170 130" aria-hidden className="h-full w-auto overflow-visible">
      <rect x="20" y="30" width="62" height="80" rx="8" fill="white" stroke="var(--border)" strokeWidth="2" />
      {[
        [32, 44],
        [56, 44],
        [32, 66],
        [56, 66],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="12" rx="2" fill="var(--brand-100)" />
      ))}
      <rect x="42" y="90" width="18" height="20" rx="2" fill="var(--primary)" />
      <circle cx="118" cy="66" r="34" fill="var(--rose-50)" />
      <circle cx="118" cy="66" r="24" fill="none" stroke="var(--rose)" strokeWidth="5" />
      <motion.path
        d="M101 83l34-34"
        stroke="var(--rose)"
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ ...DRAW, delay: 0.5 }}
      />
    </svg>
  );
};

export const FreshArt = function () {
  return (
    <svg viewBox="0 0 240 130" aria-hidden className="h-full w-auto overflow-visible">
      <g fill="none" stroke="white" strokeOpacity=".18" strokeWidth="2">
        <circle cx="70" cy="65" r="48" />
        <circle cx="70" cy="65" r="30" />
      </g>
      <motion.circle
        cx="70"
        cy="65"
        r="14"
        fill="var(--brand-300)"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "70px 65px" }}
      />
      <circle cx="150" cy="34" r="12" fill="white" fillOpacity=".14" />
      <circle cx="190" cy="56" r="12" fill="var(--brand-300)" />
      <circle cx="160" cy="96" r="12" fill="white" fillOpacity=".14" />
      <path d="M186 56l3 3 6-6" stroke="var(--brand-900)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M118 65h22" stroke="var(--brand-300)" strokeWidth="2" strokeDasharray="4 5" />
    </svg>
  );
};
