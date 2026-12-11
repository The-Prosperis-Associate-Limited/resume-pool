"use client";

import { FolderPlus, type LucideIcon, Pencil, UserMinus, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { relativeTime } from "@/lib/dashboard";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { ShortlistActivity, ShortlistActivityKind } from "@/types/workspace";

export const SHORTLIST_ACTIVITY: Record<ShortlistActivityKind, { icon: LucideIcon; tone: string; verb: string }> = {
  CREATED: { icon: FolderPlus, tone: "bg-brand-50 text-primary", verb: "started the list" },
  RENAMED: { icon: Pencil, tone: "bg-info-50 text-info", verb: "renamed it to" },
  ADDED: { icon: UserPlus, tone: "bg-violet-50 text-violet", verb: "added" },
  REMOVED: { icon: UserMinus, tone: "bg-line-2 text-ink-2", verb: "removed" },
};

const firstName = (name: string | null) => name?.split(/\s+/)[0] ?? "A teammate";

export const shortlistActivityText = (item: ShortlistActivity) => {
  const who = item.is_you ? "You" : firstName(item.actor);
  const candidate = item.name ?? item.public_ref ?? "a candidate";
  const { verb } = SHORTLIST_ACTIVITY[item.kind];

  if (item.kind === "CREATED") return `${who} ${verb}`;
  if (item.kind === "RENAMED") return `${who} ${verb} “${item.detail ?? ""}”`;
  return `${who} ${verb} ${candidate}`;
};

export const ShortlistFeed = function ({ items }: { items: ShortlistActivity[] }) {
  return (
    <ol className="before:bg-line-2 relative grid gap-3.5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px">
      {items.map((item, index) => {
        const { icon: Icon, tone } = SHORTLIST_ACTIVITY[item.kind];
        return (
          <motion.li
            key={`${item.kind}-${item.at}-${index}`}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...SPRING, delay: 0.1 + Math.min(index, 8) * 0.04 }}
            className="relative flex gap-3"
          >
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] ring-4 ring-white", tone)}>
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-[13px] leading-snug break-words">{shortlistActivityText(item)}</p>
              <p className="text-subtle mt-0.5 text-[11px]">{relativeTime(item.at)}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
};
