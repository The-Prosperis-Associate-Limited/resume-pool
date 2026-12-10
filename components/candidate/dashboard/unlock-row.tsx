import { Bookmark, Eye, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { CompanyTile } from "@/components/shared/initials-avatar";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/billing";
import { isWithin, relativeTime } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { CompanyUnlock } from "@/types/dashboard";

const NEW_MS = 48 * 60 * 60 * 1000;

export const UnlockCard = function ({ unlock, exact }: { unlock: CompanyUnlock; exact?: boolean }) {
  const fresh = isWithin(unlock.unlocked_at, NEW_MS);
  const when = exact ? formatDate(unlock.unlocked_at) : relativeTime(unlock.unlocked_at);

  return (
    <li
      className={cn(
        "ease-smooth hover:border-brand-200 flex items-center gap-3 rounded-[14px] border p-3.5 transition-colors duration-300",
        fresh && "border-brand-200 from-brand-50 bg-gradient-to-r to-white to-60%",
      )}
    >
      <CompanyTile name={unlock.company.name} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <b className="truncate text-sm">{unlock.company.name}</b>
          {fresh && <Badge variant="brand">New</Badge>}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {unlock.company.domain ? `${unlock.company.domain} · ` : ""}Unlocked {exact ? `on ${when}` : when}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5 sm:hidden">
          <Signals unlock={unlock} />
        </div>
      </div>
      <div className="hidden shrink-0 flex-wrap justify-end gap-1.5 sm:flex">
        <Signals unlock={unlock} />
      </div>
      {unlock.thread_id && (
        <Link
          href={`/candidate/messages/${unlock.thread_id}`}
          aria-label={`Open your conversation with ${unlock.company.name}`}
          className="text-muted-foreground hover:text-primary hover:bg-brand-50 grid size-9 shrink-0 place-items-center rounded-[10px] transition-colors"
        >
          <MessagesSquare className="size-4" />
        </Link>
      )}
    </li>
  );
};

const Signals = function ({ unlock }: { unlock: CompanyUnlock }) {
  return (
    <>
      {unlock.shortlisted && (
        <Badge variant="info">
          <Bookmark /> Shortlisted you
        </Badge>
      )}
      {unlock.thread_id && (
        <Badge variant="secondary">
          <MessagesSquare /> Sent a message
        </Badge>
      )}
      {unlock.viewed_cv && !unlock.shortlisted && !unlock.thread_id && (
        <Badge variant="secondary">
          <Eye /> Viewed CV
        </Badge>
      )}
    </>
  );
};
