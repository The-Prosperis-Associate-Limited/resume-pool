import { Bookmark, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/billing";
import { relativeTime } from "@/lib/dashboard";
import { initialsOf } from "@/lib/messaging";
import type { CompanyUnlock } from "@/types/dashboard";

export const UnlockRow = function ({ unlock, exact }: { unlock: CompanyUnlock; exact?: boolean }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="bg-brand-50 text-brand-700 grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold">
        {initialsOf(unlock.company.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{unlock.company.name}</p>
        <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          {unlock.company.domain && <span>{unlock.company.domain}</span>}
          <span>
            Unlocked your CV {exact ? `on ${formatDate(unlock.unlocked_at)}` : relativeTime(unlock.unlocked_at)}
          </span>
          {unlock.shortlisted && (
            <span className="text-brand-700 inline-flex items-center gap-0.5 font-semibold">
              <Bookmark className="size-3" /> Shortlisted you
            </span>
          )}
        </p>
      </div>
      {unlock.thread_id && (
        <Link
          href={`/candidate/messages/${unlock.thread_id}`}
          aria-label={`Open your conversation with ${unlock.company.name}`}
          className="text-muted-foreground hover:text-primary hover:bg-brand-50 grid size-9 shrink-0 place-items-center rounded-lg transition-colors"
        >
          <MessagesSquare className="size-4" />
        </Link>
      )}
    </li>
  );
};
