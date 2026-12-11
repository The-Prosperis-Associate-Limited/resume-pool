"use client";

import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ChevronLeft, Lock, Mail, Phone, UserRound } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShortlistPicker } from "@/components/workspace/shortlist-picker";
import { useUnlockGate } from "@/hooks/use-unlock-gate";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { poolQueryKey, readPoolQuery } from "@/lib/pool";
import type { PoolSearchResponse } from "@/types/pool";
import { UnlockButton } from "./unlock-button";

export const bullets = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

// Previous and next come from the results the search page already loaded; a CV opened from a link has neither.
export const usePoolNeighbours = function (publicRef: string, basePath: string) {
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const here = params.toString();
  const cached = queryClient.getQueryData<InfiniteData<PoolSearchResponse>>(
    poolQueryKey(readPoolQuery(new URLSearchParams(here))),
  );
  const list = cached?.pages.flatMap((page) => page.data) ?? [];
  const index = list.findIndex((candidate) => candidate.public_ref === publicRef);
  const hrefOf = (ref: string | undefined) => (ref ? `${basePath}/${ref}${here ? `?${here}` : ""}` : null);

  return {
    back: here ? `${basePath}?${here}` : basePath,
    previous: index > 0 ? hrefOf(list[index - 1]?.public_ref) : null,
    next: index >= 0 ? hrefOf(list[index + 1]?.public_ref) : null,
    match: index >= 0 ? (list[index]?.match ?? null) : null,
  };
};

interface TopBarProps {
  back: { href: string; label: string };
  current: string;
  previous?: string | null;
  next?: string | null;
  actions?: React.ReactNode;
}

export const CvTopBar = function ({ back, current, previous, next, actions }: TopBarProps) {
  return (
    <div className="flex items-center gap-2">
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
        <Link
          href={back.href}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 font-semibold"
        >
          <ChevronLeft className="size-4 sm:hidden" />
          {back.label}
        </Link>
        <span className="text-subtle hidden sm:inline">/</span>
        <b className="hidden truncate sm:inline">{current}</b>
      </nav>
      {previous && (
        <Button asChild variant="ghost" size="sm">
          <Link href={previous}>
            <ArrowLeft /> <span className="max-sm:sr-only">Previous</span>
          </Link>
        </Button>
      )}
      {next && (
        <Button asChild variant="ghost" size="sm">
          <Link href={next}>
            <span className="max-sm:sr-only">Next</span> <ArrowRight />
          </Link>
        </Button>
      )}
      {actions}
    </div>
  );
};

export const Facts = function ({ facts }: { facts: [string, string][] }) {
  return (
    <dl className="relative mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {facts.map(([label, value]) => (
        <div key={label} className="rounded-[14px] border bg-white px-3.5 py-3">
          <dt className="text-muted-foreground text-[11.5px] font-semibold">{label}</dt>
          <dd className="mt-0.5 text-sm font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export const CvHero = function ({ children }: { children: React.ReactNode }) {
  return (
    <div className="from-brand-50 relative overflow-hidden rounded-t-[22px] border-b bg-linear-135 to-white to-55% p-5 sm:p-6.5">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-15 -right-15 size-55 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--brand-500)_16%,transparent),transparent_70%)]"
      />
      {children}
    </div>
  );
};

export const CvSection = function ({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-line-2 border-b px-5 py-5.5 last:border-b-0 sm:px-6.5">
      <h3 className="text-subtle mb-3.5 text-xs font-bold tracking-[0.08em] uppercase">{title}</h3>
      {children}
    </section>
  );
};

interface UnlockProps {
  publicRef: string;
  title: string;
  onUnlocked: (left: number) => void;
  hired?: boolean;
}

export const UnlockWall = function ({ publicRef, title, onUnlocked, hired }: UnlockProps) {
  const gate = useUnlockGate();
  const role = useViewerRole();

  const line =
    gate.state === "ready"
      ? `Uses 1 of your ${gate.quota.left} unlock${gate.quota.left === 1 ? "" : "s"} left today.`
      : gate.state === "exhausted"
        ? "You've used today's unlocks. They reset at 12:00 AM Lagos time."
        : gate.state === "guest"
          ? "Create a free company account to subscribe and unlock CVs. Browsing stays free."
          : gate.state === "no-plan"
            ? "Choose a plan to unlock CVs. Browsing stays free."
            : gate.state === "other-role"
              ? "Only company accounts can unlock CVs."
              : "";

  return (
    <div className="band-bg dot-grid relative mx-4 mb-4 overflow-hidden rounded-[20px] p-6.5 text-center text-white *:relative sm:mx-6.5 sm:mb-6.5">
      <span className="mx-auto grid size-14 place-items-center rounded-[18px] border border-white/20 bg-white/12">
        <Lock className="size-6" />
      </span>
      <h3 className="mt-4 text-[19px] font-extrabold tracking-[-0.02em]">Unlock to see who this is</h3>
      <p className="text-art-muted mx-auto mt-2 max-w-[420px] text-sm">
        Name, phone, email, employers and the original CV file. {line}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <UnlockButton
          publicRef={publicRef}
          title={title}
          unlocked={false}
          onUnlocked={onUnlocked}
          variant="white"
          hired={hired}
        />
        {role === "CLIENT" && <ShortlistPicker publicRef={publicRef} variant="glass" />}
        {role === null && (
          <Button asChild variant="glass">
            <Link href={`/auth/signin?callbackUrl=${encodeURIComponent(`/dashboard/search/${publicRef}`)}`}>
              Sign in
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};

const LOCKED = [
  { icon: UserRound, label: "Name", width: "max-w-38" },
  { icon: Phone, label: "Phone", width: "max-w-30" },
  { icon: Mail, label: "Email", width: "max-w-42" },
];

export const LockedContactCard = function ({ publicRef, title, onUnlocked, hired }: UnlockProps) {
  return (
    <Card className="gap-0 p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[15px] font-bold">Contact details</h3>
        <span className="bg-line-2 text-ink-2 inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-[11.5px] font-bold">
          <Lock className="size-3" /> Locked
        </span>
      </div>
      <ul className="mt-2">
        {LOCKED.map(({ icon: Icon, label, width }) => (
          <li
            key={label}
            className="border-line-2 flex items-center gap-3 border-b border-dashed py-2.75 last:border-b-0"
          >
            <span className="bg-line-2 text-subtle grid size-8.5 shrink-0 place-items-center rounded-[10px]">
              <Icon className="size-4" />
            </span>
            <span aria-hidden className={`preview-redacted h-2.75 flex-1 rounded-[5px] ${width}`} />
            <span className="sr-only">{label} hidden until unlocked</span>
          </li>
        ))}
      </ul>
      <UnlockButton
        publicRef={publicRef}
        title={title}
        unlocked={false}
        onUnlocked={onUnlocked}
        showLeft
        className="mt-4 w-full"
        hired={hired}
      />
    </Card>
  );
};
