"use client";

import { Bell, LockOpen, PenLine, Phone, Search, ShieldCheck, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Stagger, StaggerItem, Swap } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { SectionHead } from "./section-head";

type Side = "employers" | "candidates";

const steps = (reviewHours: number): Record<Side, { icon: LucideIcon; title: string; body: string }[]> => ({
  employers: [
    {
      icon: Search,
      title: "Search for free",
      body: "Filter by role, skills, experience, location and salary band. Previews never show a name or contact details.",
    },
    {
      icon: LockOpen,
      title: "Subscribe and unlock",
      body: "Every plan comes with CV unlocks each day, shared by your team. Reopening a CV you already unlocked is always free.",
    },
    {
      icon: Phone,
      title: "Call the people you want",
      body: "See the full CV, name, email and phone. Shortlist, download, and message the candidate or call them directly.",
    },
  ],
  candidates: [
    {
      icon: PenLine,
      title: "Build your profile",
      body: "Eight short steps: experience, skills, preferences and your CV, uploaded or built here. Free, always.",
    },
    {
      icon: ShieldCheck,
      title: "We review it",
      body: `A person at Prosperis checks it within ${reviewHours} hours. If anything needs fixing, you're told exactly what.`,
    },
    {
      icon: Bell,
      title: "Get found",
      body: "Companies see an anonymous preview. When one unlocks your CV, you're told who, so you know whose call to expect.",
    },
  ],
});

export const HowItWorks = function ({ reviewHours }: { reviewHours: number }) {
  const [side, setSide] = useState<Side>("employers");

  return (
    <section id="how" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:py-25">
      <div className="mx-auto max-w-300">
        <SectionHead
          kicker="How it works"
          title="Two sides, one reviewed pool"
          lead="Candidates list once and get found. Employers search, shortlist and reach out on their own schedule."
        />
        <div className="mb-10 flex justify-center">
          <AppTabs
            value={side}
            onValueChange={setSide}
            listClassName="[&_button]:h-9.5 [&_button]:px-5 [&_button]:text-[13.5px]"
            tabs={[
              { value: "employers", label: "I'm hiring" },
              { value: "candidates", label: "I'm looking for work" },
            ]}
          />
        </div>
        <Swap swapKey={side}>
          <Stagger inView step={0.08} className="relative grid gap-9 md:grid-cols-3 md:gap-5">
            <span
              aria-hidden
              className="absolute top-8.5 right-[16%] left-[16%] hidden h-0.5 bg-[repeating-linear-gradient(90deg,var(--brand-200)_0_8px,transparent_8px_14px)] md:block"
            />
            {steps(reviewHours)[side].map(({ icon: Icon, title, body }, i) => (
              <StaggerItem key={title} className="relative px-3 text-center">
                <span className="text-primary shadow-card relative mx-auto mb-5 grid size-17 place-items-center rounded-[22px] border bg-white">
                  <Icon className="size-5.5" />
                  <em className="bg-foreground absolute -top-2 -right-2 grid size-6 place-items-center rounded-full text-[11px] font-extrabold text-white not-italic">
                    {i + 1}
                  </em>
                </span>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="text-muted-foreground mx-auto mt-2 max-w-80 text-sm">{body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Swap>
      </div>
    </section>
  );
};
