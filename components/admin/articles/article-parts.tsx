"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import type { BadgeStyle } from "@/components/shared/status-badge";
import { AUDIENCE, AUDIENCES } from "@/lib/articles";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { ArticleAudience, ArticleStatus } from "@/types/article";

export const ARTICLE_STATUS: Record<ArticleStatus, BadgeStyle> = {
  PUBLISHED: { label: "Published", box: "bg-success-50 text-success", dot: "bg-current" },
  DRAFT: { label: "Draft", box: "bg-warn-50 text-warn", dot: "bg-current" },
};

interface AudienceProps {
  value: ArticleAudience | null;
  onChange: (value: ArticleAudience) => void;
  disabled?: boolean;
}

export const AudiencePicker = function ({ value, onChange, disabled }: AudienceProps) {
  const id = useId();
  return (
    <LayoutGroup id={id}>
      <div role="radiogroup" aria-label="Audience" className="grid grid-cols-2 gap-2">
        {AUDIENCES.map((audience) => {
          const active = value === audience;
          return (
            <button
              key={audience}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(audience)}
              className={cn(
                "focus-visible:ring-ring/50 relative rounded-[12px] border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-[3px] disabled:opacity-60",
                active ? "border-primary" : "hover:border-brand-300 bg-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="audience"
                  transition={SPRING}
                  className="bg-brand-50 absolute inset-0 rounded-[11px]"
                />
              )}
              <span className="relative block text-[13px] font-bold">{AUDIENCE[audience].short}</span>
              <span className="text-muted-foreground relative block text-[11.5px]">
                {AUDIENCE[audience].reader === "candidates" ? "Shown with List your CV" : "Shown with Browse talent"}
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
};
