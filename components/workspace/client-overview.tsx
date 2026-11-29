"use client";

import {
  ArrowRight,
  Bookmark,
  FileLock2,
  MessagesSquare,
  Search,
  SearchCheck,
  Unlock,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { PoolSearchArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBillingSummary } from "@/hooks/use-billing-summary";
import { useSession } from "@/hooks/use-session";
import { useWorkspaceSummary } from "@/hooks/use-workspace-summary";
import { formatDate } from "@/lib/billing";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface StatProps {
  icon: LucideIcon;
  label: string;
  value: number | undefined;
  hint: string;
  href: string;
  accent?: boolean;
}

const Stat = function ({ icon: Icon, label, value, hint, href, accent }: StatProps) {
  return (
    <motion.div whileHover={{ y: -2 }} transition={SPRING} className="h-full">
      <Link
        href={href}
        className={cn(
          "hover:border-brand-600/40 flex h-full flex-col gap-3 rounded-2xl border bg-white p-4.5 transition-colors",
          accent && "border-teal-200",
        )}
      >
        <span className="flex items-center justify-between">
          <span className="bg-brand-50 text-primary grid size-9 place-items-center rounded-lg">
            <Icon className="size-4.5" />
          </span>
          <ArrowRight className="text-faint size-4" />
        </span>
        <span>
          {value === undefined ? (
            <Skeleton className="h-8 w-12" />
          ) : (
            <span className="block text-[28px] leading-none font-extrabold tabular-nums">{value}</span>
          )}
          <span className="mt-1.5 block text-sm font-bold">{label}</span>
          <span className="text-muted-foreground block text-xs">{hint}</span>
        </span>
      </Link>
    </motion.div>
  );
};

export const ClientOverview = function () {
  const { user } = useSession();
  const summary = useWorkspaceSummary();
  const { summary: billing } = useBillingSummary();
  const quota = billing?.quota;
  const isOwner = user?.client_account?.role !== "MEMBER";

  return (
    <Stagger step={0.07} className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
      <StaggerItem>
        {user ? (
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">
            Welcome, {user.first_name ?? "there"}
          </h1>
        ) : (
          <Skeleton className="h-8 w-64" />
        )}
        <p className="text-muted-foreground mt-1.5">
          {user?.client_account?.company?.name
            ? `${user.client_account.company.name}'s hiring workspace.`
            : "Your hiring workspace."}
        </p>
      </StaggerItem>

      <StaggerItem className="flex flex-col gap-5 rounded-2xl border bg-white p-6 sm:flex-row sm:items-center">
        <PoolSearchArt className="h-24 w-36 shrink-0" />
        <div className="min-w-0 flex-1">
          {!billing ? (
            <Skeleton className="h-16 w-full max-w-md" />
          ) : quota ? (
            <>
              <p className="text-lg font-extrabold tracking-tight">
                {quota.left} of {quota.allowance} unlocks left today
              </p>
              <p className="text-muted-foreground mt-0.5 text-sm">
                {billing.plan_name} plan{billing.ends_at ? ` until ${formatDate(billing.ends_at)}` : ""}. Unused unlocks
                reset at midnight, and reopening a CV you&apos;ve unlocked is always free.
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-extrabold tracking-tight">Find your next hire</p>
              <p className="text-muted-foreground mt-0.5 text-sm">
                Search reviewed, anonymised profiles for free.{" "}
                {isOwner
                  ? "Choose a plan to unlock full CVs and contact details."
                  : "Your company's owner can choose a plan to unlock full CVs."}
              </p>
            </>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild className="rounded-xl">
              <Link href="/dashboard/search">
                <Search /> Search talent
              </Link>
            </Button>
            {billing && !quota && isOwner && (
              <Button asChild variant="outline" className="rounded-xl">
                <Link href="/dashboard/billing">
                  <Unlock /> Choose a plan
                </Link>
              </Button>
            )}
          </div>
        </div>
      </StaggerItem>

      <StaggerItem className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          icon={MessagesSquare}
          label="Unread messages"
          value={summary?.unread_messages}
          hint={
            summary?.unread_threads
              ? `In ${summary.unread_threads} conversation${summary.unread_threads === 1 ? "" : "s"}`
              : "You're all caught up"
          }
          href="/dashboard/messages"
          accent={!!summary?.unread_messages}
        />
        <Stat
          icon={SearchCheck}
          label="New matches"
          value={summary?.saved_search_new}
          hint="Across your saved searches"
          href="/dashboard/saved-searches"
          accent={!!summary?.saved_search_new}
        />
        <Stat
          icon={Bookmark}
          label="Shortlists"
          value={summary?.shortlists}
          hint="Shared with your team"
          href="/dashboard/shortlists"
        />
        <Stat
          icon={FileLock2}
          label="Unlocked CVs"
          value={summary?.unlocked}
          hint="Yours to keep"
          href="/dashboard/unlocked"
        />
      </StaggerItem>
    </Stagger>
  );
};
