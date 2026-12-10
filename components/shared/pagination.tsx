"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  total?: number;
  noun?: string;
  className?: string;
}

type Item = number | "gap-start" | "gap-end";

const itemsFor = (page: number, totalPages: number): Item[] => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

  const from = Math.max(2, page - 1);
  const to = Math.min(totalPages - 1, page + 1);
  const items: Item[] = [1];

  if (from > 2) items.push("gap-start");
  for (let index = from; index <= to; index++) items.push(index);
  if (to < totalPages - 1) items.push("gap-end");
  items.push(totalPages);

  return items;
};

export const Pagination = function ({ page, totalPages, onPageChange, total, noun = "result", className }: Props) {
  const id = useId();

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className={cn("flex flex-wrap items-center justify-between gap-3 text-[13px]", className)}>
      <p className="text-muted-foreground tabular-nums">
        Page {page} of {totalPages}
        {total !== undefined && ` · ${total} ${noun}${total === 1 ? "" : "s"}`}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft />
        </Button>
        <LayoutGroup id={id}>
          {itemsFor(page, totalPages).map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                aria-current={item === page ? "page" : undefined}
                onClick={() => onPageChange(item)}
                className={cn(
                  "focus-visible:ring-ring/50 relative grid h-8 min-w-8 place-items-center rounded-[9px] px-2 font-semibold tabular-nums outline-none focus-visible:ring-3",
                  item === page ? "text-white" : "text-ink-2 hover:bg-line-2",
                )}
              >
                {item === page && (
                  <motion.span
                    layoutId="page"
                    transition={SPRING}
                    className="bg-primary absolute inset-0 rounded-[9px]"
                  />
                )}
                <span className="relative">{item}</span>
              </button>
            ) : (
              <span key={item} className="text-subtle px-1">
                …
              </span>
            ),
          )}
        </LayoutGroup>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
};
