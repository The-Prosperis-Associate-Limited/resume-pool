"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Stagger, StaggerItem, Swap } from "@/components/motion/motion-primitives";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

type Side = "employers" | "candidates";

const steps = (reviewHours: number): Record<Side, { title: string; body: string }[]> => ({
  employers: [
    {
      title: "Browse for free",
      body: "Filter by role, skills, experience, location and salary band. Previews never show a name or contact details.",
    },
    {
      title: "Pick a plan",
      body: "Every plan comes with CV unlocks each day, shared by your team. Reopening a CV you already unlocked is always free.",
    },
    {
      title: "Unlock and reach out",
      body: "See the full CV, name, email and phone. Shortlist, download, and message the candidate or call them directly.",
    },
  ],
  candidates: [
    {
      title: "Build your profile",
      body: "Eight short steps: experience, skills, preferences and your CV, uploaded or built here. Free, always.",
    },
    {
      title: "Get reviewed",
      body: `A Prosperis reviewer checks your CV within ${reviewHours} hours. If something needs fixing, we tell you exactly what.`,
    },
    {
      title: "Get found",
      body: "Companies see an anonymous preview. When one unlocks your CV, you're told who, so you know whose call to expect.",
    },
  ],
});

const TABS: { side: Side; label: string }[] = [
  { side: "employers", label: "For employers" },
  { side: "candidates", label: "For candidates" },
];

export const HowItWorks = function ({ reviewHours }: { reviewHours: number }) {
  const [side, setSide] = useState<Side>("employers");

  return (
    <section id="how" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          kicker="How it works"
          title="Two sides, one reviewed pool"
          lead="Candidates list once and get found. Employers search, shortlist and reach out on their own schedule."
        />
        <div className="mb-9 flex justify-center">
          <div role="tablist" aria-label="Who it's for" className="bg-muted inline-flex rounded-xl p-1">
            {TABS.map((tab) => (
              <button
                key={tab.side}
                role="tab"
                aria-selected={side === tab.side}
                onClick={() => setSide(tab.side)}
                className={cn(
                  "relative rounded-[9px] px-4 py-2 text-sm font-semibold transition-colors sm:px-5",
                  side === tab.side ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {side === tab.side && (
                  <motion.span
                    layoutId="how-tab"
                    transition={SPRING}
                    className="absolute inset-0 rounded-[9px] bg-white shadow-sm"
                  />
                )}
                <span className="relative">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
        <Swap swapKey={side}>
          <Stagger step={0.07} className="grid gap-5 md:grid-cols-3">
            {steps(reviewHours)[side].map((step, i) => (
              <StaggerItem key={step.title} className="bg-page rounded-[18px] border p-7">
                <span className="text-primary grid size-10 place-items-center rounded-xl border bg-white font-extrabold shadow-sm">
                  {i + 1}
                </span>
                <h3 className="mt-5 mb-2 text-[19px] font-bold">{step.title}</h3>
                <p className="text-muted-foreground text-[14.5px]">{step.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Swap>
      </div>
    </section>
  );
};
