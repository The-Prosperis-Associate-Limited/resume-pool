"use client";

import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

import { CvTemplateArt } from "@/components/illustrations/cv-template-art";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CvTemplate } from "@/types/candidate";

const OPTIONS: { value: CvTemplate; title: string; sub: string }[] = [
  { value: "PROFESSIONAL", title: "Professional", sub: "Leads with your work history" },
  { value: "SKILLS_FIRST", title: "Skills first", sub: "Dark header, skills before roles" },
  { value: "GRADUATE", title: "Graduate", sub: "Education and skills first" },
];

interface Props {
  value: CvTemplate;
  recommended: { template: CvTemplate; reason: string };
  onChange: (value: CvTemplate) => void;
}

export const CvTemplatePicker = function ({ value, recommended, onChange }: Props) {
  return (
    <div>
      <div role="radiogroup" aria-label="CV design" className="grid gap-2.5 sm:grid-cols-3">
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          const isRecommended = recommended.template === option.value;

          return (
            <motion.label
              key={option.value}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING}
              className={cn(
                "has-focus-visible:ring-brand-600/15 relative flex cursor-pointer items-center gap-3.5 rounded-2xl border-[1.5px] bg-white p-3 transition-colors has-focus-visible:ring-4 sm:flex-col sm:items-start",
                selected ? "border-transparent" : "border-border hover:border-brand-600/40",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="cv-template-active"
                  transition={SPRING}
                  style={{ borderRadius: 16 }}
                  className="bg-brand-50 absolute -inset-[1.5px] shadow-[inset_0_0_0_2px_var(--primary)]"
                />
              )}
              <input
                type="radio"
                name="cv-template"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <CvTemplateArt template={option.value} className="relative h-20 w-15 shrink-0 sm:h-24 sm:w-18" />
              <span className="relative min-w-0">
                <span className="flex flex-wrap items-center gap-1.5">
                  <b className="text-sm">{option.title}</b>
                  {isRecommended && (
                    <span className="bg-primary text-primary-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold">
                      <Sparkles className="size-3" /> Recommended
                    </span>
                  )}
                </span>
                <span className="text-muted-foreground block text-[12.5px]">{option.sub}</span>
              </span>
            </motion.label>
          );
        })}
      </div>
      {recommended.reason && (
        <p className="text-ink-2 mt-2.5 flex gap-2 text-[13px]">
          <Sparkles className="text-primary mt-0.5 size-3.5 shrink-0" />
          {recommended.reason}
        </p>
      )}
    </div>
  );
};
