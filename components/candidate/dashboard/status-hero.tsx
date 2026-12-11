"use client";

import { Eye, EyeOff, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CountUp } from "@/components/motion/count-up";
import { CandidatePreviewCard } from "@/components/onboarding/candidate-preview-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useVisibilityAction } from "@/hooks/use-visibility-action";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { formatCount } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import type { CandidatePreview } from "@/types/candidate";
import type { CandidateDashboard } from "@/types/dashboard";
import { HiredDialog } from "./hired-dialog";

const DAY_MS = 24 * 60 * 60 * 1000;

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const sinceUpdate = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS);
  return days < 1 ? "Today" : days === 1 ? "1 day" : `${days} days`;
};

const Mini = function ({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-[14px] border border-white/10 bg-white/8 px-3.5 py-3 backdrop-blur-xs">
      <b className="block text-lg leading-tight tracking-[-0.03em] sm:text-xl">{value}</b>
      <span className="text-art-muted text-[11.5px] font-semibold">{label}</span>
    </div>
  );
};

interface Props {
  dashboard: CandidateDashboard;
  preview: CandidatePreview;
  firstName: string | null;
}

export const StatusHero = function ({ dashboard, preview, firstName }: Props) {
  const { status, stats } = dashboard;
  const [confirm, setConfirm] = useState<"pause" | "lookingAgain" | "hideHired" | null>(null);
  const [hiredOpen, setHiredOpen] = useState(false);
  const pause = useVisibilityAction("pause", () => setConfirm(null));
  const lookingAgain = useVisibilityAction("lookingAgain", () => setConfirm(null));
  const unpause = useVisibilityAction("unpause");
  const hiredVisibility = useSubmitData<{ visible: boolean }>({
    url: API_ENDPOINTS.candidate.hiredVisibility,
    onSuccessMessage: ({ visible }) =>
      visible ? "Your profile is back in the pool, marked hired." : "Your profile is hidden from companies.",
    onSuccess: () => setConfirm(null),
  });
  const requested = useSearchParams().get("do");
  const router = useRouter();
  const pathname = usePathname();

  const [handled, setHandled] = useState<string | null>(null);

  if (requested !== handled) {
    setHandled(requested);
    if (requested === "pause" && status === "LIVE") setConfirm("pause");
    if (requested === "hired" && (status === "LIVE" || status === "PAUSED")) setHiredOpen(true);
  }

  // The command menu asks for a dialog through the url; it is cleared so a refresh does not reopen it.
  useEffect(() => {
    if (requested) router.replace(pathname, { scroll: false });
  }, [requested, router, pathname]);

  if (status !== "LIVE" && status !== "PAUSED" && status !== "HIRED" && status !== "REMOVED") return null;

  const found = stats.appearances.last_7_days;
  const unlocks = stats.unlocks.total;

  const copy = {
    LIVE: {
      eyebrow: dashboard.live_since
        ? `Live in the pool · since ${shortDate(dashboard.live_since)}`
        : "Live in the pool",
      title:
        found > 0 ? (
          <>
            Employers found you{" "}
            <span className="text-art-glow">
              {formatCount(found)} time{found === 1 ? "" : "s"}
            </span>{" "}
            this week.
          </>
        ) : (
          "You're live. Employers can find you in search."
        ),
      body:
        unlocks > 0
          ? `Your name and contacts stay hidden until a company unlocks your CV. ${formatCount(unlocks)} ${unlocks === 1 ? "company has" : "companies have"} so far${stats.shortlisted.companies ? `, and you're on ${formatCount(stats.shortlisted.entries)} shortlist${stats.shortlisted.entries === 1 ? "" : "s"}` : ""}.`
          : `Companies see you as ${dashboard.public_ref}. Your name and contacts stay hidden until one unlocks your CV.`,
    },
    PAUSED: {
      eyebrow: "Paused",
      title: "Your profile is paused.",
      body: "Companies can't find you in search right now. Unpause to go straight back in, with no new review.",
    },
    HIRED: {
      eyebrow: "Hired",
      title: "Congratulations on the new role.",
      body: dashboard.hired_visible
        ? "Your profile stays in the pool with a Hired badge, so companies know you're settled. Hide it or come back whenever you like."
        : "Your profile is hidden from search, so companies won't contact you. Come back whenever you're open to offers again.",
    },
    REMOVED: {
      eyebrow: "Removed",
      title: "Your profile was removed.",
      body: "A reviewer removed your profile from CVplace. Contact support if you think this is a mistake.",
    },
  }[status];

  return (
    <section className="brand-hero relative grid gap-6 overflow-hidden rounded-[22px] p-5 text-white sm:p-6.5 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="relative min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "size-2.5 shrink-0 rounded-full",
              status === "LIVE" ? "bg-art-live live-dot" : status === "HIRED" ? "bg-highlight" : "bg-white/50",
            )}
          />
          <span className="text-art-mint text-xs font-bold tracking-[0.08em] uppercase">{copy.eyebrow}</span>
        </div>
        <h2 className="mt-3 text-[21px] leading-tight font-extrabold tracking-[-0.035em] sm:text-[26px]">
          {copy.title}
        </h2>
        <p className="text-art-muted mt-2 max-w-xl text-sm sm:text-[15px]">{copy.body}</p>

        {status !== "REMOVED" && (
          <div className="mt-5 grid max-w-[520px] grid-cols-3 gap-1.5 sm:gap-2.5">
            {dashboard.rank ? (
              <Mini
                value={
                  <>
                    Top <CountUp value={dashboard.rank.top_percent} />%
                  </>
                }
                label={`of live candidates in ${dashboard.rank.state}`}
              />
            ) : (
              <Mini value={<CountUp value={stats.preview_views.last_7_days} />} label="Preview views this week" />
            )}
            <Mini
              value={<CountUp value={unlocks} />}
              label={unlocks === 1 ? "Company unlocked you" : "Companies unlocked you"}
            />
            <Mini value={sinceUpdate(dashboard.updated_at)} label="Since your last update" />
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {status === "LIVE" && (
            <>
              <Button variant="white" size="sm" onClick={() => setHiredOpen(true)}>
                <Trophy /> I&apos;ve been hired
              </Button>
              <Button variant="glass" size="sm" onClick={() => setConfirm("pause")}>
                <Pause /> Pause profile
              </Button>
            </>
          )}
          {status === "PAUSED" && (
            <>
              <Button variant="white" size="sm" onClick={() => unpause.mutate()} isLoading={unpause.isPending}>
                <Play /> Unpause
              </Button>
              <Button variant="glass" size="sm" onClick={() => setHiredOpen(true)}>
                <Trophy /> I&apos;ve been hired
              </Button>
            </>
          )}
          {status === "HIRED" && (
            <>
              <Button variant="white" size="sm" onClick={() => setConfirm("lookingAgain")}>
                <RotateCcw /> I&apos;m looking again
              </Button>
              {dashboard.hired_visible ? (
                <Button variant="glass" size="sm" onClick={() => setConfirm("hideHired")}>
                  <EyeOff /> Hide my profile
                </Button>
              ) : (
                <Button
                  variant="glass"
                  size="sm"
                  isLoading={hiredVisibility.isPending}
                  onClick={() => hiredVisibility.mutate({ visible: true })}
                >
                  <Eye /> Show it, marked hired
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="relative hidden md:block">
        <p className="text-art-muted mb-2.5 text-xs font-semibold">How employers see you</p>
        <CandidatePreviewCard preview={preview} showHiddenList={false} tilted />
      </div>

      <ConfirmDialog
        isOpen={confirm === "pause"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Pause your profile?"
        description="You'll leave search straight away. Companies that already unlocked your CV keep it. Come back any time from this page."
        confirmLabel="Pause profile"
        confirmVariant="dark"
        icon={Pause}
        tone="neutral"
        onConfirm={() => pause.mutate()}
        isLoading={pause.isPending}
      />
      <ConfirmDialog
        isOpen={confirm === "lookingAgain"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Back in the pool?"
        description="Your profile goes straight back into search. If your last role changed, update your experience too. That sends it for a quick review."
        confirmLabel="I'm looking again"
        icon={RotateCcw}
        onConfirm={() => lookingAgain.mutate()}
        isLoading={lookingAgain.isPending}
      />
      <ConfirmDialog
        isOpen={confirm === "hideHired"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Hide your profile?"
        description="It leaves search straight away. Companies that already unlocked your CV keep it. You can show it again from this page."
        confirmLabel="Hide profile"
        confirmVariant="dark"
        icon={EyeOff}
        tone="neutral"
        onConfirm={() => hiredVisibility.mutate({ visible: false })}
        isLoading={hiredVisibility.isPending}
      />
      <HiredDialog isOpen={hiredOpen} onOpenChange={setHiredOpen} name={firstName} />
    </section>
  );
};
