"use client";

import { Pause, PartyPopper, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { HireArt, LiveProfileArt, PausedArt } from "@/components/illustrations/empty-art";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useVisibilityAction, type VisibilityAction } from "@/hooks/use-visibility-action";
import { formatDate } from "@/lib/billing";
import type { CandidateDashboard } from "@/types/dashboard";

interface Confirmable {
  action: VisibilityAction;
  title: string;
  description: string;
  confirmLabel: string;
  icon: typeof Pause;
}

const CONFIRMS: Partial<Record<VisibilityAction, Confirmable>> = {
  pause: {
    action: "pause",
    title: "Pause your profile?",
    description:
      "Companies stop seeing you in search straight away. Companies that already unlocked your CV keep your details. Unpause any time, with no new review.",
    confirmLabel: "Pause profile",
    icon: Pause,
  },
  hired: {
    action: "hired",
    title: "Congratulations! Leave the pool?",
    description:
      "Your profile leaves the pool so companies stop contacting you. Everything is kept, and you can mark yourself as looking again whenever you like.",
    confirmLabel: "Yes, I've been hired",
    icon: PartyPopper,
  },
  lookingAgain: {
    action: "lookingAgain",
    title: "Back in the pool?",
    description:
      "Your profile goes straight back into search. If your last role changed, update your experience too. That sends it for a quick review.",
    confirmLabel: "I'm looking again",
    icon: RotateCcw,
  },
};

const ConfirmAction = function ({
  kind,
  variant = "outline",
  label,
}: {
  kind: "pause" | "hired" | "lookingAgain";
  variant?: "outline" | "default";
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const config = CONFIRMS[kind] as Confirmable;
  const mutation = useVisibilityAction(kind, () => setOpen(false));
  const Icon = config.icon;

  return (
    <>
      <Button variant={variant} className="rounded-xl" onClick={() => setOpen(true)}>
        <Icon /> {label}
      </Button>
      <ConfirmDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={config.title}
        description={config.description}
        confirmLabel={config.confirmLabel}
        icon={Icon}
        iconClassName="text-primary"
        onConfirm={() => mutation.mutate()}
        isLoading={mutation.isPending}
      />
    </>
  );
};

const UnpauseButton = function () {
  const unpause = useVisibilityAction("unpause");
  return (
    <Button className="rounded-xl" onClick={() => unpause.mutate()} isLoading={unpause.isPending}>
      <Play /> Unpause
    </Button>
  );
};

export const StatusHero = function ({ dashboard }: { dashboard: CandidateDashboard }) {
  const { status } = dashboard;

  const content = {
    LIVE: {
      art: <LiveProfileArt className="h-24 w-32 shrink-0" />,
      title: "Your profile is live",
      body: `Companies can find you in search as ${dashboard.public_ref}. Your name and contacts stay hidden until someone unlocks your CV.`,
      actions: (
        <>
          <ConfirmAction kind="pause" label="Pause" />
          <ConfirmAction kind="hired" label="I've been hired" />
        </>
      ),
    },
    PAUSED: {
      art: <PausedArt className="h-24 w-32 shrink-0" />,
      title: "Your profile is paused",
      body: "Companies can't find you in search right now. Unpause to go straight back in. No review needed.",
      actions: (
        <>
          <UnpauseButton />
          <ConfirmAction kind="hired" label="I've been hired" />
        </>
      ),
    },
    HIRED: {
      art: <HireArt className="h-24 w-32 shrink-0" />,
      title: "Congratulations on the new role",
      body: "Your profile has left the pool, so companies won't contact you. Come back whenever you're open to offers again.",
      actions: <ConfirmAction kind="lookingAgain" variant="default" label="I'm looking again" />,
    },
    REMOVED: {
      art: <PausedArt className="h-24 w-32 shrink-0" />,
      title: "Your profile was removed",
      body: "A reviewer removed your profile from Resume Pool. Contact support if you think this is a mistake.",
      actions: null,
    },
  }[status as "LIVE" | "PAUSED" | "HIRED" | "REMOVED"];

  if (!content) return null;

  return (
    <div className="flex flex-col gap-5 rounded-2xl border bg-white p-6 sm:flex-row sm:items-center sm:p-7">
      {content.art}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={status} />
          {status === "LIVE" && dashboard.live_since && (
            <span className="text-muted-foreground text-xs">Listed since {formatDate(dashboard.live_since)}</span>
          )}
        </div>
        <h2 className="mt-2.5 text-xl font-extrabold tracking-tight">{content.title}</h2>
        <p className="text-muted-foreground mt-1 text-[15px]">{content.body}</p>
        {content.actions && <div className="mt-4 flex flex-wrap gap-2">{content.actions}</div>}
      </div>
    </div>
  );
};
