import { BadgeCheck, Bookmark, Check, Eye, LockOpen, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { CompanyTile } from "@/components/shared/initials-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/billing";
import { isWithin, relativeTime } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { CompanyUnlock } from "@/types/dashboard";

const NEW_MS = 48 * 60 * 60 * 1000;

export const UNLOCK_COLUMNS = "md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1.3fr)_9.5rem]";

const steps = (unlock: CompanyUnlock) => [
  { label: "Unlocked", icon: LockOpen, done: true },
  { label: "Viewed CV", icon: Eye, done: unlock.viewed_cv },
  { label: "Shortlisted", icon: Bookmark, done: unlock.shortlisted },
  { label: "Messaged", icon: MessagesSquare, done: unlock.thread_id !== null },
];

const Journey = function ({ unlock }: { unlock: CompanyUnlock }) {
  const list = steps(unlock);
  const reached = list.filter((step) => step.done).map((step) => step.label.toLowerCase());

  return (
    <div className="grid gap-1.5">
      <ol className="flex items-center" aria-label={`So far: ${reached.join(", ")}`}>
        {list.map((step, index) => (
          <li key={step.label} className="flex flex-1 items-center last:flex-none">
            <span
              title={step.label}
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border transition-colors",
                step.done ? "border-primary bg-primary text-white" : "border-line-strong text-subtle bg-white",
              )}
            >
              {step.done && index > 0 ? <Check className="size-3.5" /> : <step.icon className="size-3.5" />}
            </span>
            {index < list.length - 1 && (
              <span
                className={cn("mx-1 h-0.5 flex-1 rounded-full", list[index + 1].done ? "bg-primary" : "bg-border")}
              />
            )}
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground text-xs">
        {unlock.thread_id
          ? "In touch through Messages"
          : unlock.shortlisted
            ? "Shortlisted you, no message yet"
            : unlock.viewed_cv
              ? "Read your CV"
              : "Hasn't opened your CV yet"}
      </p>
    </div>
  );
};

export const UnlockJourneyRow = function ({ unlock }: { unlock: CompanyUnlock }) {
  const fresh = isWithin(unlock.unlocked_at, NEW_MS);

  return (
    <div
      className={cn(
        "hover:bg-page/60 grid items-center gap-3.5 px-4 py-4 transition-colors sm:px-5 md:gap-5",
        UNLOCK_COLUMNS,
        fresh && "from-brand-50/80 bg-linear-90 to-white to-50%",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <CompanyTile name={unlock.company.name} />
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            <b className="truncate text-sm">{unlock.company.name}</b>
            {fresh && <Badge variant="brand">New</Badge>}
          </p>
          <p className="text-muted-foreground flex min-w-0 items-center gap-1 text-xs">
            {unlock.company.domain && <BadgeCheck className="text-primary size-3.5 shrink-0" />}
            {unlock.company.domain ? (
              <span className="truncate">
                {unlock.company.domain}
                <span className="md:hidden"> · unlocked {relativeTime(unlock.unlocked_at)}</span>
              </span>
            ) : (
              <span className="truncate">Unlocked {relativeTime(unlock.unlocked_at)}</span>
            )}
          </p>
        </div>
      </div>

      <p className="text-sm max-md:hidden">
        <b className="block font-semibold">{formatDate(unlock.unlocked_at)}</b>
        <span className="text-muted-foreground text-xs">{relativeTime(unlock.unlocked_at)}</span>
      </p>

      <Journey unlock={unlock} />

      <div className="md:justify-self-end">
        {unlock.thread_id ? (
          <Button asChild variant="soft" size="sm" className="max-md:w-full">
            <Link href={`/candidate/messages/${unlock.thread_id}`}>
              <MessagesSquare /> Open chat
            </Link>
          </Button>
        ) : (
          <p className="text-muted-foreground text-xs md:text-right">
            {unlock.company.domain ? "They'll call, email or message you" : "Waiting to hear from them"}
          </p>
        )}
      </div>
    </div>
  );
};
