"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { StillLookingArt } from "@/components/illustrations/empty-art";
import { Button } from "@/components/ui/button";
import { useVisibilityAction } from "@/hooks/use-visibility-action";
import { formatDate } from "@/lib/billing";
import { fadeUp } from "@/lib/motion";
import type { CandidateDashboard } from "@/types/dashboard";

export const StillLookingBanner = function ({
  question,
}: {
  question: NonNullable<CandidateDashboard["still_looking"]>;
}) {
  const answer = useVisibilityAction("stillLooking");

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="border-highlight/40 from-highlight-50 flex flex-col gap-4 rounded-[18px] border bg-linear-to-br to-white to-70% p-5 shadow-xs sm:flex-row sm:items-center"
    >
      <StillLookingArt className="h-20 w-28 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-ink text-lg font-extrabold tracking-[-0.03em]">Are you still looking?</p>
        <p className="text-ink-2 mt-0.5 text-sm">
          Companies pay to reach people who are open to offers. Tell us by {formatDate(question.pauses_at)} or
          we&apos;ll pause your profile. Found a job? Use &ldquo;I&apos;ve been hired&rdquo; in the card below.
        </p>
      </div>
      <Button size="lg" className="shrink-0" onClick={() => answer.mutate()} isLoading={answer.isPending}>
        <Check /> Yes, I&apos;m still looking
      </Button>
    </motion.div>
  );
};
