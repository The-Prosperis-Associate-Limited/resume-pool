"use client";

import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Collapse } from "@/components/motion/motion-primitives";
import { cn } from "@/lib/utils";

type Tone = "brand" | "info" | "warning" | "danger" | "success";

const TONES: Record<Tone, { box: string; icon: typeof Info; tint: string }> = {
  brand: { box: "bg-brand-50 border-brand-100 text-ink-2", tint: "text-primary", icon: Info },
  info: { box: "bg-info-50 border-info-100 text-ink-2", tint: "text-info", icon: Info },
  warning: { box: "bg-warn-50 border-warn-100/70 text-warn", tint: "text-warn", icon: AlertTriangle },
  danger: { box: "bg-danger-50 border-danger-100/70 text-destructive", tint: "text-destructive", icon: AlertTriangle },
  success: { box: "bg-success-50 border-success-100/70 text-success", tint: "text-success", icon: CheckCircle2 },
};

interface Props {
  tone?: Tone;
  show?: boolean;
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

// Renders through Collapse, so a notice slides open and closed instead of shoving the form.
export const Notice = function ({ tone = "brand", show = true, title, action, children, className }: Props) {
  const { box, tint, icon: Icon } = TONES[tone];

  return (
    <Collapse show={show}>
      <div
        role={tone === "danger" || tone === "warning" ? "alert" : "status"}
        className={cn("flex items-start gap-3 rounded-[14px] border p-3.5 text-[13px]", box, className)}
      >
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] bg-white shadow-xs", tint)}>
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1 self-center">
          {title && <p className="text-foreground font-bold">{title}</p>}
          <div className={cn(title && "mt-0.5")}>{children}</div>
        </div>
        {action && <div className="shrink-0 self-center">{action}</div>}
      </div>
    </Collapse>
  );
};
