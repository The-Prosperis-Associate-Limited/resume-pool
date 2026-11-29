"use client";

import { Briefcase, CircleCheck, Lock, MapPin, ShieldCheck, Unlock, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { EASE_OUT } from "@/lib/motion";
import type { PublicPool } from "@/types/public";

const bob = (distance: number, duration: number, delay = 0) => ({
  animate: { y: [0, -distance, 0] },
  transition: { duration, repeat: Infinity, ease: "easeInOut" as const, delay },
});

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.6, ease: EASE_OUT, delay },
});

const CHECKS = ["Real person, verified email", "Profile matches the CV", "Not a duplicate"];

// A sample preview, drawn the way the pool shows one: no name, no employer, contact locked.
export const HeroStage = function ({ pool }: { pool: PublicPool | null }) {
  const peak = Math.max(1, ...(pool?.trend.map((d) => d.count) ?? [1]));

  return (
    <div aria-hidden className="relative mx-auto h-[420px] w-full max-w-[480px] sm:h-[480px] lg:max-w-none">
      <motion.div
        {...enter(0.1)}
        className="absolute top-12 left-0 w-full rounded-2xl border bg-white p-5 shadow-[0_24px_60px_-20px_rgb(15_23_42/0.25)] sm:left-8 sm:w-[380px]"
      >
        <div className="flex items-center justify-between">
          <span className="bg-brand-50 text-brand-700 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold">
            <ShieldCheck className="size-3.5" /> Reviewed
          </span>
          <span className="text-faint text-xs font-semibold">RP-20417</span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <AnonAvatar className="size-11" />
          <div>
            <p className="text-lg font-bold">Senior Accountant</p>
            <p className="text-muted-foreground text-sm">ICAN chartered · FMCG and retail</p>
          </div>
        </div>
        <div className="text-muted-foreground mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1 [&_svg]:size-3.5">
          <span>
            <Briefcase /> 7 yrs
          </span>
          <span>
            <MapPin /> Lagos
          </span>
          <span>
            <Wallet /> ₦450k–600k/mo
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["IFRS", "Sage 300", "Tax filing", "Excel"].map((skill) => (
            <span key={skill} className="bg-muted text-ink-2 rounded-md px-2 py-0.5 text-xs font-semibold">
              {skill}
            </span>
          ))}
        </div>
        <div className="bg-page mt-4 rounded-xl border border-dashed p-3.5">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3.5" /> Name, contact and full CV
            </span>
            <span className="text-muted-foreground text-xs font-medium">1 unlock</span>
          </div>
          <div className="mt-2.5 grid gap-1.5">
            {["70%", "52%", "62%"].map((width) => (
              <i key={width} className="block h-2 rounded bg-slate-200" style={{ width }} />
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div {...enter(0.35)} className="absolute top-0 right-0 hidden sm:block">
        <motion.div
          {...bob(8, 5)}
          className="flex w-[260px] items-center gap-3 rounded-2xl border bg-white p-3 shadow-[0_18px_40px_-18px_rgb(15_23_42/0.3)]"
        >
          <span className="bg-brand-50 text-primary grid size-9 place-items-center rounded-xl">
            <Unlock className="size-4" />
          </span>
          <div>
            <p className="text-sm font-bold">CV unlocked</p>
            <p className="text-muted-foreground text-xs">Product Designer · Abuja</p>
          </div>
        </motion.div>
      </motion.div>

      <motion.div {...enter(0.5)} className="absolute bottom-6 left-0 z-10">
        <motion.div
          {...bob(7, 6, 0.8)}
          className="w-[280px] rounded-2xl border bg-white p-4 shadow-[0_18px_40px_-18px_rgb(15_23_42/0.3)]"
        >
          <p className="text-muted-foreground mb-2.5 text-[11px] font-bold tracking-[0.08em] uppercase">
            Review checklist
          </p>
          <ul className="grid gap-2 text-sm">
            {CHECKS.map((check) => (
              <li key={check} className="flex items-center gap-2">
                <CircleCheck className="size-4 text-emerald-600" /> {check}
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>

      <motion.div
        {...enter(0.65)}
        className="bg-brand-900 absolute right-2 bottom-0 hidden w-[230px] rounded-2xl p-4 text-white shadow-xl sm:block"
      >
        {pool ? (
          <>
            <p className="text-art-mint text-xs">New profiles this week</p>
            <p className="text-3xl font-extrabold tracking-tight tabular-nums">+{pool.new_this_week}</p>
            <div className="mt-2.5 flex h-11 items-end gap-1">
              {pool.trend.map((day, i) => (
                <motion.i
                  key={day.day}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(8, (day.count / peak) * 100)}%` }}
                  transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.9 + i * 0.05 }}
                  className={
                    i === pool.trend.length - 1 ? "bg-art-glow flex-1 rounded-t" : "bg-art-glow/35 flex-1 rounded-t"
                  }
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="text-art-mint text-xs">Unlocks reset</p>
            <p className="text-3xl font-extrabold tracking-tight">Every day</p>
            <p className="text-art-muted mt-1.5 text-xs">Reopening a CV you unlocked is always free.</p>
          </>
        )}
      </motion.div>
    </div>
  );
};
