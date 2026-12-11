"use client";

import { BadgeCheck, Banknote, Flag, ShieldAlert, UserRoundCheck, UserRoundX, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { relativeTime } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { AdminActivityEntry, AdminActivityKind } from "@/types/admin-ops";

const ACTIVITY: Record<AdminActivityKind, { verb: string; icon: LucideIcon; tone: string }> = {
  APPROVED: { verb: "approved", icon: UserRoundCheck, tone: "bg-success-50 text-success" },
  REJECTED: { verb: "sent back", icon: UserRoundX, tone: "bg-danger-50 text-destructive" },
  PAYMENT_CONFIRMED: { verb: "confirmed a transfer from", icon: Banknote, tone: "bg-brand-50 text-primary" },
  PAYMENT_RETURNED: { verb: "returned a receipt from", icon: Banknote, tone: "bg-highlight-50 text-warn" },
  REPORT_UPHELD: { verb: "upheld a report on", icon: Flag, tone: "bg-danger-50 text-destructive" },
  REPORT_DISMISSED: { verb: "dismissed a report on", icon: Flag, tone: "bg-line-2 text-muted-foreground" },
  FLAG_ACTIONED: { verb: "actioned a flag on", icon: ShieldAlert, tone: "bg-danger-50 text-destructive" },
  FLAG_CLEARED: { verb: "cleared a flag on", icon: ShieldAlert, tone: "bg-line-2 text-muted-foreground" },
  EXTEND: { verb: "extended", icon: BadgeCheck, tone: "bg-info-50 text-info" },
  REFUND: { verb: "recorded a refund on", icon: Banknote, tone: "bg-violet-50 text-violet" },
  SUSPEND: { verb: "suspended", icon: ShieldAlert, tone: "bg-danger-50 text-destructive" },
  REINSTATE: { verb: "reinstated", icon: BadgeCheck, tone: "bg-success-50 text-success" },
};

interface Props {
  entries: AdminActivityEntry[];
  empty: string;
}

export const ActivityFeed = function ({ entries, empty }: Props) {
  if (entries.length === 0) return <p className="text-muted-foreground py-6 text-center text-sm">{empty}</p>;

  return (
    <Stagger step={0.04} className="relative grid gap-3.5">
      <span className="bg-line-2 absolute top-3 bottom-3 left-3.75 w-px" aria-hidden />
      {entries.map((entry, index) => {
        const kind = ACTIVITY[entry.kind];
        return (
          <StaggerItem key={`${entry.kind}-${entry.at}-${index}`} className="relative flex gap-3">
            <span className={cn("grid size-7.5 shrink-0 place-items-center rounded-full ring-4 ring-white", kind.tone)}>
              <kind.icon className="size-3.5" />
            </span>
            <p className="min-w-0 flex-1 text-[13px] leading-snug">
              <b>{entry.is_you ? "You" : (entry.actor ?? "An admin")}</b> {kind.verb}{" "}
              <Link href={entry.href} className="font-semibold break-words hover:underline">
                {entry.subject}
              </Link>
              <span className="text-muted-foreground block text-xs">{relativeTime(entry.at)}</span>
            </p>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
};
