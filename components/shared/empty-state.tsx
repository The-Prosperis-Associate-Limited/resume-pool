"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Props {
  icon?: LucideIcon;
  art?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState = function ({ icon: Icon, art, title, description, action, className }: Props) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className={cn(
        "border-line-strong/80 grid place-items-center gap-3.5 rounded-[18px] border border-dashed bg-white px-6 py-14 text-center",
        className,
      )}
    >
      {art ? (
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
          {art}
        </motion.div>
      ) : (
        Icon && (
          <span className="bg-brand-50 text-primary grid size-14 place-items-center rounded-[18px] shadow-[inset_0_0_0_1px_var(--brand-100)]">
            <Icon className="size-6" />
          </span>
        )
      )}
      <div>
        <p className="text-[15px] font-bold tracking-tight">{title}</p>
        {description && <p className="text-muted-foreground mx-auto mt-1 max-w-md text-[13px]">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
};
