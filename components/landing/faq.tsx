"use client";

import { Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Collapse, Reveal } from "@/components/motion/motion-primitives";
import { SPRING } from "@/lib/motion";
import { SectionHead } from "./section-head";

const QUESTIONS = [
  {
    q: "Is it really free for candidates?",
    a: "Yes. Listing your CV, being reviewed and being found cost nothing, now or later. Companies pay to unlock CVs.",
  },
  {
    q: "Can my current employer see my profile?",
    a: "Not if you hide it from them. Name the companies you want to block and they never see your profile, even as an anonymous preview.",
  },
  {
    q: "What counts as an unlock?",
    a: "Opening a CV for the first time. It shows the full CV and the candidate's name, email and phone. Opening it again is free, and your team shares one daily allowance.",
  },
  {
    q: "How do companies pay?",
    a: "By bank transfer. Upload the receipt, our team confirms it, and your plan starts straight away.",
  },
  {
    q: "What happens when someone gets hired?",
    a: "They mark themselves hired and leave the pool. Candidates who go quiet are asked whether they're still looking, so the pool stays current.",
  },
];

export const Faq = function () {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="scroll-mt-20 px-4 pt-4 pb-20 sm:px-6 lg:pb-25">
      <div className="mx-auto max-w-190">
        <SectionHead kicker="Questions" title="Good to know" />
        <Reveal inView>
          {QUESTIONS.map((item, i) => (
            <div key={item.q} className="border-b">
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 py-5.5 text-left text-base font-bold"
              >
                {item.q}
                <motion.span
                  animate={{ rotate: open === i ? 45 : 0 }}
                  transition={SPRING}
                  className={open === i ? "text-primary" : "text-muted-foreground"}
                >
                  <Plus className="size-5" />
                </motion.span>
              </button>
              <Collapse show={open === i}>
                <p className="text-muted-foreground pb-5.5">{item.a}</p>
              </Collapse>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
};
