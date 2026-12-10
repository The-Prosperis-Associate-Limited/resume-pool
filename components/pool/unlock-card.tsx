"use client";

import { ArrowRight, CheckCircle2, FileText, Lock, Mail, Phone, ShieldCheck, Unlock, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppDialog } from "@/components/shared/app-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShortlistPicker } from "@/components/workspace/shortlist-picker";
import { useBillingSummary } from "@/hooks/use-billing-summary";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { formatDateTime, resetLabel } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { UnlockResult } from "@/types/billing";
import type { APIResponse } from "@/types/response";

// Placeholder shapes only: the real details never reach the browser before an unlock.
const LOCKED_ROWS = [
  { icon: UserRound, label: "Full name", width: "w-32" },
  { icon: Phone, label: "Phone number", width: "w-36" },
  { icon: Mail, label: "Email address", width: "w-44" },
  { icon: FileText, label: "Full CV file", width: "w-28" },
];

interface Props {
  publicRef: string;
  headline: string;
  unlocked: boolean;
}

const ClientAction = function ({ publicRef, headline, unlocked }: Props) {
  const router = useRouter();
  const { summary } = useBillingSummary();
  const [confirming, setConfirming] = useState(false);
  const fullCv = `/dashboard/unlocked/${publicRef}`;

  const unlock = useSubmitData<{ public_ref: string }, APIResponse<UnlockResult>>({
    url: API_ENDPOINTS.client.unlock,
    onSuccessMessage: "CV unlocked",
    onSuccess: () => router.push(fullCv),
  });

  if (unlocked) {
    return (
      <Button asChild size="lg" className="mt-4 w-full">
        <Link href={fullCv}>
          Open the full CV <ArrowRight />
        </Link>
      </Button>
    );
  }

  if (!summary) return <Skeleton className="mt-4 h-12 rounded-[13px]" />;

  const quota = summary.quota;

  if (!quota) {
    return (
      <>
        <Button asChild size="lg" className="mt-4 w-full">
          <Link href="/dashboard/billing">
            {summary.company_verified ? "Choose a plan to unlock" : "Verify your company to unlock"}
          </Link>
        </Button>
        <p className="text-muted-foreground mt-2 text-center text-xs">
          {summary.open?.status === "PAYMENT_REVIEW"
            ? "We're confirming your payment. Unlocking opens once it's done."
            : "Browsing stays free."}
        </p>
      </>
    );
  }

  if (quota.left === 0) {
    return (
      <>
        <Button size="lg" className="mt-4 w-full" disabled>
          <Lock /> No unlocks left today
        </Button>
        <p className="text-muted-foreground mt-2 text-center text-xs">
          Your {quota.allowance} unlocks reset at {formatDateTime(quota.resets_at)}.{" "}
          <Link href="/dashboard/billing" className="text-primary font-semibold">
            Upgrade
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <Button size="lg" className="mt-4 w-full" onClick={() => setConfirming(true)}>
        <Unlock /> Unlock CV · 1 unlock
      </Button>
      <p className="text-muted-foreground mt-2 text-center text-xs">
        You have {quota.left} unlock{quota.left === 1 ? "" : "s"} left today. Reopening later is free.
      </p>

      <AppDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title="Unlock this CV?"
        description={
          <>
            You&apos;ll see the full CV and contact details for <b>{headline}</b> · {publicRef}. The candidate is told
            your company unlocked it.
          </>
        }
        primaryAction={{
          label: "Unlock CV",
          isLoading: unlock.isPending,
          onClick: () => unlock.mutate({ public_ref: publicRef }),
        }}
      >
        <dl className="bg-page grid grid-cols-3 gap-3 rounded-[14px] border p-3.5 text-center">
          <div>
            <dt className="text-muted-foreground text-xs font-semibold">Unlocks left now</dt>
            <dd className="text-lg font-extrabold tabular-nums">{quota.left}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs font-semibold">After this unlock</dt>
            <dd className="text-primary text-lg font-extrabold tabular-nums">{quota.left - 1}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs font-semibold">Resets</dt>
            <dd className="text-sm font-bold">{resetLabel(quota.resets_at)}</dd>
          </div>
        </dl>
      </AppDialog>
    </>
  );
};

export const UnlockCard = function ({ publicRef, headline, unlocked }: Props) {
  const role = useViewerRole();

  return (
    <aside
      id="unlock"
      className="scroll-mt-24 overflow-hidden rounded-[22px] border bg-white shadow-sm lg:sticky lg:top-24"
    >
      <div className="band-bg dot-grid relative p-5.5 text-white *:relative">
        <span className="mb-3.5 grid size-12 place-items-center rounded-2xl border border-white/20 bg-white/12">
          {unlocked ? <CheckCircle2 className="size-5.5" /> : <Lock className="size-5.5" />}
        </span>
        <p className="flex items-center gap-2 text-base font-bold">
          {unlocked ? "You've unlocked this CV" : "Contact details locked"}
        </p>
        <p className="mt-1.5 text-[13.5px] text-teal-100/80">
          {unlocked
            ? "The name, contact details, employers and CV file are on the full CV page."
            : "Unlock to see the candidate's name, phone, email, employer names and download the full CV."}
        </p>
      </div>
      <div className="p-5">
        {!unlocked && (
          <ul>
            {LOCKED_ROWS.map(({ icon: Icon, label, width }) => (
              <li
                key={label}
                className="border-line-2 flex items-center gap-3 border-b border-dashed py-3 last:border-b-0"
              >
                <span className="bg-brand-50 text-primary grid size-8.5 shrink-0 place-items-center rounded-[10px]">
                  <Icon className="size-4" />
                </span>
                <span className="sr-only">{label} hidden</span>
                <span
                  aria-hidden
                  className={`h-2.75 rounded-[5px] bg-[repeating-linear-gradient(90deg,var(--border)_0_6px,var(--line-2)_6px_10px)] ${width}`}
                />
              </li>
            ))}
          </ul>
        )}

        {role === undefined ? (
          <Skeleton className="mt-4 h-12 rounded-[13px]" />
        ) : role === "CLIENT" ? (
          <>
            <ClientAction publicRef={publicRef} headline={headline} unlocked={unlocked} />
            <ShortlistPicker publicRef={publicRef} className="mt-2.5 w-full" />
          </>
        ) : role === null ? (
          <>
            <Button asChild size="lg" className="mt-4 w-full">
              <Link href="/auth/signup?role=client">Create a company account to unlock</Link>
            </Button>
            <p className="text-muted-foreground mt-2 text-center text-xs">
              Already hiring with us?{" "}
              <Link
                href={`/auth/signin?callbackUrl=${encodeURIComponent(`/dashboard/search/${publicRef}`)}`}
                className="text-primary font-semibold"
              >
                Sign in
              </Link>
            </p>
          </>
        ) : (
          <p className="bg-page text-muted-foreground mt-4 rounded-[14px] p-3 text-center text-[13px]">
            Only company accounts can unlock CVs.
          </p>
        )}

        <p className="text-muted-foreground mt-4 flex items-start gap-2 border-t pt-3.5 text-xs">
          <ShieldCheck className="text-primary mt-px size-3.5 shrink-0" />
          Every profile is reviewed by Prosperis before it joins the pool.
        </p>
      </div>
    </aside>
  );
};
