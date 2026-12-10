"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fadeUp, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface AppTab<T extends string> {
  value: T;
  label: React.ReactNode;
  count?: number;
  content?: React.ReactNode;
}

interface Props<T extends string> {
  tabs: AppTab<T>[];
  value: T;
  onValueChange: (value: T) => void;
  variant?: "segmented" | "line" | "dark";
  fill?: boolean;
  className?: string;
  listClassName?: string;
}

const LIST = {
  segmented:
    "bg-line-2 relative inline-flex h-auto w-max group-data-horizontal/tabs:h-auto gap-0.5 rounded-[11px] p-[3px]",
  dark: "relative inline-flex h-auto w-max group-data-horizontal/tabs:h-auto gap-0.5 rounded-[11px] bg-white/8 p-[3px]",
  line: "border-border relative flex h-auto w-full justify-start group-data-horizontal/tabs:h-auto gap-5.5 rounded-none border-b bg-transparent p-0",
} as const;

const FOCUS = "focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-none";

const TRIGGER = {
  segmented:
    "text-muted-foreground data-active:text-foreground hover:text-foreground relative h-7 flex-none rounded-[8px] border-0 px-3 text-[12.5px] font-semibold data-active:bg-transparent data-active:shadow-none",
  dark: "relative h-7 flex-none rounded-[8px] border-0 px-3 text-[12.5px] font-semibold text-slate-400 hover:text-white data-active:bg-transparent data-active:text-white data-active:shadow-none",
  line: "text-muted-foreground data-active:text-foreground hover:text-foreground relative h-auto flex-none rounded-none border-0 px-0 pt-2.5 pb-3 text-[13.5px] font-semibold after:hidden data-active:bg-transparent data-active:shadow-none",
} as const;

const INDICATOR = {
  segmented: "absolute inset-0 -z-0 rounded-[8px] bg-white shadow-sm",
  dark: "absolute inset-0 -z-0 rounded-[8px] bg-white/14",
  line: "bg-primary absolute inset-x-0 -bottom-px h-0.5 rounded-full",
} as const;

export function AppTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  variant = "segmented",
  fill,
  className,
  listClassName,
}: Props<T>) {
  const id = useId();
  const hasContent = tabs.some((tab) => tab.content !== undefined);

  return (
    <Tabs value={value} onValueChange={(next) => onValueChange(next as T)} className={cn("gap-0", className)}>
      <div className={cn(variant === "line" && "scrollbar-none overflow-x-auto overflow-y-hidden")}>
        <TabsList className={cn(LIST[variant], fill && "flex w-full", listClassName)}>
          <LayoutGroup id={id}>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className={cn(TRIGGER[variant], FOCUS, fill && "flex-1")}>
                {tab.value === value && (
                  <motion.span layoutId="indicator" transition={SPRING} className={INDICATOR[variant]} />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.75">
                  {tab.label}
                  {tab.count !== undefined && (
                    <span
                      className={cn(
                        "rounded-full px-1.75 text-[11px] leading-4.75 font-bold tabular-nums",
                        tab.value === value ? "bg-brand-50 text-brand-700" : "bg-line-2 text-ink-2",
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </span>
              </TabsTrigger>
            ))}
          </LayoutGroup>
        </TabsList>
      </div>

      {hasContent &&
        tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-5">
            <motion.div variants={fadeUp} initial="hidden" animate="show">
              {tab.content}
            </motion.div>
          </TabsContent>
        ))}
    </Tabs>
  );
}
