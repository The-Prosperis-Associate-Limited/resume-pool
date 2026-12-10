import type { LucideIcon } from "lucide-react";
import { ShieldAlert } from "lucide-react";
import type { Counterpart } from "@/lib/messaging";
import { cn } from "@/lib/utils";
import { ThreadAvatar } from "./thread-avatar";

export const DetailsHead = function ({ counterpart, badge }: { counterpart: Counterpart; badge?: React.ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2.5 px-5 pt-6 pb-5 text-center">
      <ThreadAvatar counterpart={counterpart} size="lg" />
      <div className="min-w-0">
        <p className="text-[15px] font-bold break-words">{counterpart.name}</p>
        {counterpart.sub && <p className="text-muted-foreground mt-0.5 text-xs break-words">{counterpart.sub}</p>}
      </div>
      {badge}
    </div>
  );
};

export interface DetailFact {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
}

export const DetailsFacts = function ({ facts }: { facts: DetailFact[] }) {
  return (
    <ul className="border-line-2 divide-line-2 mx-4 divide-y rounded-[14px] border">
      {facts.map((fact) => (
        <li key={fact.label} className="flex items-center gap-3 px-3.5 py-3">
          <span className="bg-line-2 text-ink-2 grid size-8 shrink-0 place-items-center rounded-[10px]">
            <fact.icon className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="text-muted-foreground block text-[11.5px]">{fact.label}</span>
            <span className="block text-[13px] font-semibold break-words">{fact.value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
};

export const DetailsSection = function ({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid gap-2 px-4 pt-4", className)}>{children}</div>;
};

export const SafetyNote = function ({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-warn-50 border-warn-100 text-ink-2 mx-4 mt-4 flex gap-2.5 rounded-[14px] border p-3.5 text-[12.5px]">
      <ShieldAlert className="text-warn mt-px size-4 shrink-0" />
      <p>{children}</p>
    </div>
  );
};
