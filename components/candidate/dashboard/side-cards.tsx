"use client";

import { Check, EyeOff, Pencil, Plus, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { STRENGTH_STEP } from "@/lib/dashboard";
import { EASE_OUT } from "@/lib/motion";
import { ONBOARDING_STEPS } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import type { CandidateDashboard } from "@/types/dashboard";
import { UnlockRow } from "./unlock-row";

const fromProfile = (path: string) => `${path}?from=profile`;

export const WhoUnlocked = function ({ dashboard }: { dashboard: CandidateDashboard }) {
  const { recent_unlocks: unlocks, stats } = dashboard;

  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">Who unlocked your CV</p>
        {stats.unlocks.total > 0 && (
          <Link href="/candidate/unlocks" className="text-primary text-sm font-semibold hover:underline">
            View all {stats.unlocks.total}
          </Link>
        )}
      </div>
      {unlocks.length === 0 ? (
        <div className="grid place-items-center gap-2 py-6 text-center">
          <UnlockedCvArt className="h-20 w-28" />
          <p className="text-sm font-semibold">No unlocks yet</p>
          <p className="text-muted-foreground max-w-xs text-xs">
            When a company unlocks your CV you&apos;ll see its name here and get an email, so you know who to expect a
            call from.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y">
            {unlocks.map((unlock) => (
              <UnlockRow key={`${unlock.company.name}-${unlock.unlocked_at}`} unlock={unlock} />
            ))}
          </ul>
          <p className="text-muted-foreground bg-page mt-2 rounded-xl px-3 py-2.5 text-xs">
            These companies can now see your name, phone and email. Expect a call, an email or a message here.
          </p>
        </>
      )}
    </div>
  );
};

export const ProfileStrength = function ({ strength }: { strength: CandidateDashboard["strength"] }) {
  const left = strength.items.filter((item) => !item.done).sort((a, b) => b.gain - a.gain);
  const radius = 26;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 64 64" className="size-16 shrink-0 -rotate-90" aria-hidden>
          <circle cx="32" cy="32" r={radius} fill="none" stroke="var(--brand-50)" strokeWidth="7" />
          <motion.circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - strength.percent / 100) }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          />
        </svg>
        <div>
          <p className="font-bold">
            Profile strength <span className="text-primary tabular-nums">{strength.percent}%</span>
          </p>
          <p className="text-muted-foreground text-xs">
            {left.length === 0
              ? "Everything employers look for is there."
              : `${left.length} quick win${left.length === 1 ? "" : "s"} left to reach 100%.`}
          </p>
        </div>
      </div>
      <ul className="mt-4 grid gap-1.5 text-sm">
        {[...strength.items.filter((item) => item.done), ...left].map((item) => (
          <li key={item.key}>
            {item.done ? (
              <span className="text-ink-2 flex items-center gap-2.5 py-1">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                  <Check className="size-3" />
                </span>
                {item.label}
              </span>
            ) : (
              <Link
                href={fromProfile(STRENGTH_STEP[item.key] ?? ONBOARDING_STEPS[0].path)}
                className="hover:bg-page group -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1"
              >
                <span className="text-muted-foreground grid size-5 shrink-0 place-items-center rounded-full border border-dashed">
                  <Plus className="size-3" />
                </span>
                <span className="flex-1 font-semibold">{item.label}</span>
                <span className="text-brand-700 text-xs font-bold">+{item.gain}%</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export const HiddenFrom = function ({ companies }: { companies: string[] }) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 font-bold">
          <EyeOff className="text-primary size-4" /> Hidden from
        </p>
        <Link
          href={fromProfile("/candidate/onboarding/privacy")}
          className="text-primary text-sm font-semibold hover:underline"
        >
          {companies.length ? "Edit" : "Add"}
        </Link>
      </div>
      {companies.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {companies.map((name) => (
            <span key={name} className="bg-page text-ink-2 rounded-full border px-2.5 py-1 text-xs font-medium">
              {name}
            </span>
          ))}
        </div>
      ) : null}
      <p className="text-muted-foreground mt-2.5 text-xs">
        {companies.length
          ? "These companies never see your profile in search."
          : "Add your current employer, or anyone else who shouldn't find you. Changes don't need a review."}
      </p>
    </div>
  );
};

export const EditProfile = function () {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <p className="font-bold">Edit your profile</p>
      <p className="text-muted-foreground text-xs">
        Changing your CV, headline, experience or education sends your profile back for a quick review. Salary,
        availability and preferences don&apos;t.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ONBOARDING_STEPS.map((entry) => (
          <Link
            key={entry.step}
            href={fromProfile(entry.path)}
            className="text-ink-2 hover:border-brand-600/50 hover:text-brand-700 inline-flex h-9 items-center gap-1.5 rounded-full border bg-white px-3.5 text-[13px] font-semibold transition-colors"
          >
            <Pencil className="size-3.5" /> {entry.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

export const KeepFresh = function ({ className }: { className?: string }) {
  return (
    <div className={cn("bg-brand-50 text-ink-2 flex items-start gap-3 rounded-2xl p-4 text-sm", className)}>
      <RefreshCw className="text-primary mt-0.5 size-4 shrink-0" />
      <p>
        <b>Keep your profile fresh.</b> After 60 days without a visit we&apos;ll ask if you&apos;re still looking. No
        reply in 14 days pauses your profile, so employers only reach people who are open to offers.
      </p>
    </div>
  );
};
