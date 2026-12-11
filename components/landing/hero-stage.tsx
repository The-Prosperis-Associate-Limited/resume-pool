"use client";

import { CircleCheck, LockOpen, MapPin, Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { fadeIn, SOFT_SPRING, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { PublicPool } from "@/types/public";

// A sample search, drawn the way the pool shows one: anonymised rows that only name a candidate once unlocked.
const ROWS = [
  { role: "Senior Accountant", meta: "7 yrs · Ikeja · ₦450k–550k", name: "Adaeze Okafor" },
  { role: "Financial Accountant", meta: "4 yrs · Lekki · ₦300k–380k", name: "Chinedu Eze" },
  { role: "Accounts Officer", meta: "3 yrs · Yaba · ₦220k–280k", name: "Bisi Lawal" },
];
const ALLOWANCE = 25;
const START_LEFT = 8;
const STEP_MS = 2400;

const bob = (delay: number) => ({
  animate: { y: [0, -8, 0] },
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay },
});

export const HeroStage = function ({ pool }: { pool: PublicPool | null }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const phase = step % (ROWS.length + 1);
  const unlocked = reduce ? 1 : phase;
  const left = START_LEFT - unlocked;

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setStep((value) => value + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [reduce]);

  return (
    <div aria-hidden className="relative mx-auto h-110 w-full max-w-140 sm:h-142.5">
      <motion.div
        {...bob(0)}
        className="shadow-float absolute top-0 -right-1 z-20 flex items-center gap-2.5 rounded-2xl border bg-white px-3.5 py-3 sm:-right-2.5"
      >
        <span className="bg-success-50 text-success grid size-9 place-items-center rounded-[11px]">
          <CircleCheck className="size-4" />
        </span>
        <div>
          <p className="text-xs font-bold">Approved by Prosperis</p>
          <p className="text-muted-foreground text-[11px] font-semibold">Every CV, before it goes live</p>
        </div>
      </motion.div>

      <div className="absolute inset-x-0 top-6.5 bottom-10 overflow-hidden rounded-[22px] border bg-white shadow-[0_50px_100px_-40px_rgb(10_47_44/0.45),0_1px_2px_rgb(15_23_42/0.05)] sm:top-5 sm:bottom-14 sm:left-7.5">
        <div className="border-line-2 bg-page/60 flex items-center gap-1.5 border-b px-4 py-3">
          {[0, 1, 2].map((dot) => (
            <i key={dot} className="bg-border size-2.25 rounded-full" />
          ))}
          <span className="bg-line-2 text-subtle ml-3 flex h-6 flex-1 items-center rounded-[7px] px-2.5 text-[11px] font-semibold">
            cvplace.ng/pool
          </span>
        </div>
        <div className="flex gap-2 p-4">
          <span className="flex h-9.5 flex-1 items-center gap-2 rounded-[11px] border px-3 text-[13px] font-semibold">
            <Search className="text-subtle size-3.5" /> Accountant
          </span>
          <span className="hidden h-9.5 flex-[0.7] items-center gap-2 rounded-[11px] border px-3 text-[13px] font-semibold sm:flex">
            <MapPin className="text-subtle size-3.5" /> Lagos
          </span>
        </div>
        <p className="text-muted-foreground px-4 pb-2.5 text-xs font-semibold">
          {pool ? `${pool.live.toLocaleString("en-NG")} reviewed profiles` : "Reviewed profiles"} · best match first
        </p>
        <div className="grid gap-2.5 px-4">
          {ROWS.map((row, i) => {
            const done = i < unlocked;
            const hot = !reduce && i === phase - 1;
            return (
              <motion.div
                key={row.role}
                animate={{ scale: hot ? 1.015 : 1 }}
                transition={SPRING}
                className={cn(
                  "flex items-center gap-3 rounded-[14px] border p-3 transition-colors duration-500",
                  hot && "border-brand-200 bg-brand-50 shadow-[0_10px_24px_-14px_rgb(15_118_110/0.6)]",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={done ? "named" : "anon"}
                    variants={fadeIn}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                  >
                    {done ? <InitialsAvatar name={row.name} /> : <AnonAvatar className="size-9.5" />}
                  </motion.span>
                </AnimatePresence>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold">{row.role}</p>
                  <p className="text-muted-foreground truncate text-[11.5px]">{row.meta}</p>
                  <p className="mt-1 h-4 text-[11.5px]">
                    {done ? (
                      <b>{row.name}</b>
                    ) : (
                      <i className="inline-block h-2.25 w-17.5 rounded-[5px] bg-[repeating-linear-gradient(90deg,var(--border)_0_6px,var(--line-2)_6px_10px)]" />
                    )}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex h-7 shrink-0 items-center gap-1.25 rounded-lg px-2.5 text-[11.5px] font-bold transition-colors duration-300",
                    done ? "bg-success-50 text-success" : "bg-primary text-white",
                  )}
                >
                  {done ? <CircleCheck className="size-3.5" /> : <LockOpen className="size-3.5" />}
                  {done ? "Unlocked" : "Unlock"}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <motion.div
        {...bob(-3)}
        className="quota-card shadow-float absolute bottom-0 -left-1 z-20 w-52 rounded-2xl p-3.5 text-white *:relative sm:-left-4.5 sm:w-57.5"
      >
        <p className="text-brand-200 flex justify-between text-[11px] font-bold">
          <span>Silver plan</span>
          <span className="font-medium">Resets 12:00 AM Lagos time</span>
        </p>
        <p className="mt-2 flex items-baseline gap-1.5">
          <motion.b
            key={left}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SOFT_SPRING}
            className="text-2xl leading-none font-extrabold tracking-[-0.04em]"
          >
            {left}
          </motion.b>
          <span className="text-brand-50/80 text-xs">of {ALLOWANCE} unlocks left today</span>
        </p>
        <div className="mt-2.5 grid grid-cols-25 gap-0.5">
          {Array.from({ length: ALLOWANCE }, (_, i) => (
            <i
              key={i}
              className={cn(
                "h-1.5 rounded-[3px] transition-colors duration-500",
                i < left ? "bg-white" : "bg-white/20",
              )}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};
