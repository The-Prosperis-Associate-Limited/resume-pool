"use client";

import { LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

export const LegalToc = function ({ sections }: { sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    for (const section of sections) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <LayoutGroup id="legal-toc">
      <ol className="grid gap-0.5 text-[13px]">
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "location" : undefined}
              className={cn(
                "relative block rounded-[9px] px-2.5 py-1.5 font-semibold transition-colors",
                active === section.id ? "text-brand-700" : "text-ink-2 hover:text-foreground",
              )}
            >
              {active === section.id && (
                <motion.span
                  layoutId="toc"
                  transition={SPRING}
                  className="bg-brand-50 absolute inset-0 rounded-[9px] shadow-[inset_0_0_0_1px_var(--brand-100)]"
                />
              )}
              <span className="relative">
                {index + 1}. {section.title}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </LayoutGroup>
  );
};
