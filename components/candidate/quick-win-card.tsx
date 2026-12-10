"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { STRENGTH_STEP } from "@/lib/dashboard";
import { fadeUp } from "@/lib/motion";
import type { CandidateDashboard } from "@/types/dashboard";

interface Props {
  strength: CandidateDashboard["strength"] | undefined;
  onNavigate?: () => void;
}

export const QuickWinCard = function ({ strength, onNavigate }: Props) {
  const next = strength?.items
    .filter((item) => !item.done && STRENGTH_STEP[item.key])
    .sort((a, b) => b.gain - a.gain)[0];

  if (!strength || !next) return null;

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="border-highlight/30 from-highlight-50 min-w-0 rounded-[14px] border bg-linear-160 to-white to-70% p-3.5"
    >
      <p className="text-warn flex items-center gap-1.5 text-xs font-bold">
        <Sparkles className="size-3.5" /> Quick win
      </p>
      <p className="text-ink-2 mt-2 text-xs break-words">
        Next up: <b>{next.label}</b>. Worth +{next.gain}% on your profile strength, now {strength.percent}%.
      </p>
      <Button asChild variant="outline" size="xs" className="mt-3">
        <Link href={`${STRENGTH_STEP[next.key]}?from=profile`} onClick={onNavigate}>
          Do it now <ArrowRight />
        </Link>
      </Button>
    </motion.div>
  );
};
