"use client";

import {
  Bell,
  Check,
  Eye,
  EyeOff,
  FileSearch,
  KeyRound,
  LockKeyhole,
  MessagesSquare,
  Pencil,
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { usePublicData } from "@/hooks/use-public-data";
import { formatNairaFull } from "@/lib/billing";
import { fadeUp, SPRING, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type AuthArtKey =
  "signin" | "signup-candidate" | "signup-client" | "verify" | "verify-client" | "reset" | "company" | "admin";

interface ArtCopy {
  eyebrow: string;
  title: string;
  body: string;
}

const COPY: Record<AuthArtKey, ArtCopy> = {
  signin: {
    eyebrow: "CVplace by Prosperis",
    title: "Reviewed CVs. Real people. Ready to talk.",
    body: "Every profile in the pool has been checked by a Prosperis reviewer before an employer ever sees it.",
  },
  "signup-candidate": {
    eyebrow: "For candidates",
    title: "Your next job can find you.",
    body: "List your CV once. We review it, then employers across Nigeria can find you without you applying to a single posting.",
  },
  "signup-client": {
    eyebrow: "For employers",
    title: "Skip the job post. Start with the shortlist.",
    body: "Search reviewed candidates by role, skills, location and salary, then unlock only the CVs you want to act on.",
  },
  verify: {
    eyebrow: "One quick check",
    title: "One quick check, then your profile.",
    body: "Verifying your email proves the inbox is yours. Employers reply to it, so it has to work.",
  },
  "verify-client": {
    eyebrow: "One quick check",
    title: "One quick check, then your workspace.",
    body: "Candidates reply to this address, so it has to be one your team reads.",
  },
  reset: {
    eyebrow: "Account security",
    title: "Back in, in a minute.",
    body: "Choose a new password and we'll sign you out everywhere else, so only you stay signed in.",
  },
  company: {
    eyebrow: "For employers",
    title: "One last detail before you browse.",
    body: "Candidates see which company unlocked their CV, so we need to know who you are.",
  },
  admin: {
    eyebrow: "Admin console",
    title: "Keep the pool worth paying for.",
    body: "Review CVs, handle reports and keep an eye on unusual activity. Admin accounts are created by Prosperis.",
  },
};

interface CardProps {
  icon: LucideIcon;
  title: string;
  sub: string;
  tag?: string;
  anon?: boolean;
  lifted?: boolean;
  className?: string;
}

const ArtCard = function ({ icon: Icon, title, sub, tag, anon, lifted, className }: CardProps) {
  return (
    <motion.div variants={fadeUp} className={className}>
      <motion.div
        animate={{ x: lifted ? -10 : 0 }}
        transition={SPRING}
        className={cn(
          "flex items-center gap-3 rounded-[18px] border border-white/12 px-3.5 py-3.25 backdrop-blur-md transition-colors duration-500",
          lifted ? "bg-white/12" : "bg-white/7",
        )}
      >
        {anon ? (
          <AnonAvatar tone="dark" className="size-9.5 shrink-0" />
        ) : (
          <span className="grid size-8.5 shrink-0 place-items-center rounded-[11px] bg-white/12">
            <Icon className="text-brand-300 size-4" />
          </span>
        )}
        <div className="min-w-0">
          <div className="text-sm font-bold">{title}</div>
          <div className="text-art-muted text-xs">{sub}</div>
        </div>
        {tag && (
          <span className="text-brand-300 ml-auto rounded-full bg-[rgb(94_234_212/0.16)] px-2.25 py-0.75 text-[11px] font-bold">
            {tag}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
};

const Footnote = function ({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <p className="text-art-muted flex items-center gap-2.5 text-[13px]">
      <Icon className="size-4 shrink-0" />
      {children}
    </p>
  );
};

const STEPS = {
  verify: ["Create account", "Verify email", "Build profile and upload CV", "Submit for review"],
  "verify-client": ["Create account", "Verify email", "Company details", "Choose a plan"],
} as const;

const POOL_SAMPLES = [
  { title: "Backend Engineer · 5 yrs", sub: "Yaba, Lagos · Node, PostgreSQL" },
  { title: "HR Generalist · 4 yrs", sub: "Wuse, Abuja · CIPM" },
  { title: "Sales Manager · 9 yrs", sub: "Port Harcourt · FMCG" },
];

const useCycle = function (length: number, ms = 2200) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % length), ms);
    return () => clearInterval(timer);
  }, [length, ms, reduce]);

  return reduce ? -1 : index;
};

const SigninMiddle = function () {
  const lifted = useCycle(POOL_SAMPLES.length);

  return (
    <>
      <motion.div variants={stagger(0.09)} className="my-10 grid max-w-110 gap-2.5">
        {POOL_SAMPLES.map((sample, index) => (
          <ArtCard
            key={sample.title}
            icon={UserRound}
            anon
            tag="Live"
            lifted={lifted === index}
            className={index === 1 ? "ml-8.5" : undefined}
            {...sample}
          />
        ))}
      </motion.div>
      <motion.figure
        variants={fadeUp}
        className="max-w-110 rounded-[18px] border border-white/12 bg-white/7 p-5 backdrop-blur-md"
      >
        <blockquote className="text-[14.5px] leading-relaxed text-teal-50">
          &ldquo;We filled two finance roles in a week. The CVs were what the previews said they&rsquo;d be, and every
          number we called picked up.&rdquo;
        </blockquote>
        <figcaption className="mt-3.5 flex items-center gap-2.5 text-[12.5px]">
          <span className="grid size-7.5 place-items-center rounded-full bg-linear-to-br from-indigo-400 to-indigo-700 text-[11px] font-bold">
            TB
          </span>
          <span>
            <b className="block">Tolu Bamidele</b>
            <span className="text-art-muted">Head of People, Kestrel Logistics</span>
          </span>
        </figcaption>
      </motion.figure>
    </>
  );
};

const StepsMiddle = function ({ art }: { art: "verify" | "verify-client" }) {
  return (
    <motion.div
      variants={fadeUp}
      className="my-10 max-w-105 rounded-[18px] border border-white/12 bg-white/7 p-5.5 backdrop-blur-md"
    >
      <div className="text-art-mint text-[11px] font-bold tracking-widest uppercase">What&rsquo;s next</div>
      <motion.ol variants={stagger(0.08, 0.1)} className="mt-3 grid gap-1">
        {STEPS[art].map((label, index) => {
          const state = index === 0 ? "done" : index === 1 ? "current" : "upcoming";
          return (
            <motion.li
              key={label}
              variants={fadeUp}
              className={cn("flex items-center gap-3 py-2 text-sm", state === "upcoming" && "opacity-60")}
            >
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-[10px] text-xs font-extrabold",
                  state === "done" && "bg-brand-300 text-brand-900",
                  state === "current" && "text-brand-900 bg-white shadow-[0_0_0_5px_rgb(255_255_255/0.12)]",
                  state === "upcoming" && "bg-white/12",
                )}
              >
                {state === "done" ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
              </span>
              {state === "current" ? <b>{label}</b> : <span>{label}</span>}
            </motion.li>
          );
        })}
      </motion.ol>
    </motion.div>
  );
};

const Middle = function ({ art }: { art: AuthArtKey }) {
  const { reviewHours, lowestPrice } = usePublicData();

  if (art === "signin") return <SigninMiddle />;
  if (art === "verify" || art === "verify-client") return <StepsMiddle art={art} />;

  const cards: Record<Exclude<AuthArtKey, "signin" | "verify" | "verify-client">, CardProps[]> = {
    "signup-candidate": [
      { icon: Pencil, title: "Build your profile", sub: "About 10 minutes, 8 short steps" },
      {
        icon: ShieldCheck,
        title: reviewHours ? `We review it within ${reviewHours} hours` : "A person reviews it",
        sub: "You'll know exactly what to fix, if anything",
      },
      { icon: Bell, title: "Know who unlocked your CV", sub: "So you know whose call to expect" },
    ],
    "signup-client": [
      { icon: Search, title: "Browse the pool for free", sub: "Anonymised previews, every filter" },
      {
        icon: KeyRound,
        title: lowestPrice ? `Unlock from ${formatNairaFull(lowestPrice)} a month` : "Unlock only who you want",
        sub: "A daily allowance shared by your team",
      },
      { icon: MessagesSquare, title: "Shortlist, message, hire", sub: "Everything in one workspace" },
    ],
    reset: [
      { icon: KeyRound, title: "Codes and links are single-use", sub: "Requesting a new one cancels the old one" },
      { icon: LockKeyhole, title: "Other devices are signed out", sub: "The moment your new password is saved" },
    ],
    company: [
      { icon: Eye, title: "Candidates see your company name", sub: "When you unlock their CV" },
      {
        icon: ShieldCheck,
        title: "Your phone stays with Prosperis",
        sub: "We use it if there's a problem with your account",
      },
    ],
    admin: [
      { icon: FileSearch, title: "CV review queue", sub: "Oldest first, profile and CV side by side" },
      { icon: ShieldCheck, title: "Reports and abuse watch", sub: "Pause, remove or suspend with a reason" },
      { icon: Users, title: "Clients and subscriptions", sub: "Plans, payments and unlock quotas" },
    ],
  };

  return (
    <motion.div variants={stagger(0.09)} className="my-10 grid max-w-115 gap-2.5">
      {cards[art].map((card) => (
        <ArtCard key={card.title} {...card} />
      ))}
    </motion.div>
  );
};

const FOOTNOTE: Partial<Record<AuthArtKey, { icon: LucideIcon; text: string }>> = {
  "signup-candidate": {
    icon: EyeOff,
    text: "Your name and contacts stay hidden until a subscribed employer unlocks your CV.",
  },
  "signup-client": { icon: EyeOff, text: "Previews never show a name, employer or contact details." },
  company: { icon: ShieldCheck, text: "We check your company details before your first unlock." },
  verify: { icon: ShieldCheck, text: "Codes are single-use. Requesting a new one cancels the old one." },
  "verify-client": { icon: ShieldCheck, text: "Codes are single-use. Requesting a new one cancels the old one." },
};

// Keyed on the art, so switching role on sign-up crossfades the panel instead of snapping.
export const AuthArt = function ({ art }: { art: AuthArtKey }) {
  const copy = COPY[art];
  const footnote = FOOTNOTE[art];

  return (
    <aside className="auth-art relative isolate m-3 hidden overflow-hidden rounded-[30px] p-11 text-white lg:block">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={art}
          variants={stagger(0.08, 0.05)}
          initial="hidden"
          animate="show"
          exit="exit"
          className="relative flex h-full flex-col justify-between"
        >
          <div>
            <motion.p variants={fadeUp} className="text-brand-300 text-[11px] font-bold tracking-widest uppercase">
              {copy.eyebrow}
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="mt-3 max-w-130 text-[clamp(28px,2.8vw,40px)] leading-[1.08] font-extrabold tracking-[-0.04em]"
            >
              {copy.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-art-muted mt-3.5 max-w-118 text-[15.5px]">
              {copy.body}
            </motion.p>
          </div>
          <Middle art={art} />
          <motion.div variants={fadeUp}>
            {footnote && <Footnote icon={footnote.icon}>{footnote.text}</Footnote>}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </aside>
  );
};
