"use client";

import { ArrowRightLeft, Check, Lock, X } from "lucide-react";
import { useState } from "react";

import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppInput } from "@/components/shared/app-input";
import { Notice } from "@/components/shared/notice";
import { useSubmitData } from "@/hooks/use-submit-data";
import { clearAuthCookies } from "@/lib/authService";
import { API_ENDPOINTS } from "@/lib/endpoints";

const MOVES = ["Your name, email and phone", "Your state and city", "Your work history and languages"];
const STAYS = ["Your CV and photo: you upload them on Haya Drivers", "Anything companies saw here"];

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  reason: string;
  termsUrl: string | null;
  hasPassword: boolean;
  isStaying: boolean;
  onStay: () => void;
}

export const HayaSwitchDialog = function ({
  isOpen,
  onOpenChange,
  reason,
  termsUrl,
  hasPassword,
  isStaying,
  onStay,
}: Props) {
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);

  const move = useSubmitData<void, { data: { redirect_url: string } }>({
    url: API_ENDPOINTS.candidate.moveToHaya,
    getBody: () => ({ password: password || undefined, accept_terms: accepted }),
    skipRefetch: true,
    onSuccessMessage: "Taking you to Haya Drivers",
    onSuccess: ({ data }) => {
      clearAuthCookies();
      window.location.href = data.redirect_url;
    },
  });

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Haya Drivers may suit you better"
      description="CVplace is for office, professional and skilled roles. Haya Drivers is where companies hire drivers."
      isSubmitting={move.isPending || isStaying}
      secondaryAction={{ label: "Stay on CVplace", onClick: onStay, isLoading: isStaying }}
      primaryAction={{
        label: "Switch to Haya Drivers",
        onClick: () => move.mutate(),
        isLoading: move.isPending,
        disabled: !accepted || (hasPassword && !password),
        variant: "destructive",
      }}
    >
      <div className="grid gap-4">
        <div className="bg-brand-50 flex gap-3 rounded-[14px] p-3.5">
          <span className="text-primary grid size-9 shrink-0 place-items-center rounded-[10px] bg-white shadow-xs">
            <ArrowRightLeft className="size-4.5" />
          </span>
          <p className="text-ink-2 text-[13.5px]">{reason}</p>
        </div>

        <Stagger step={0.05} className="grid gap-3 sm:grid-cols-2">
          <StaggerItem>
            <p className="text-muted-foreground mb-1.5 text-[11.5px] font-bold tracking-wide uppercase">
              Comes with you
            </p>
            <ul className="grid gap-1.5 text-[13px]">
              {MOVES.map((item) => (
                <li key={item} className="flex gap-2">
                  <Check className="text-success mt-0.5 size-3.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </StaggerItem>
          <StaggerItem>
            <p className="text-muted-foreground mb-1.5 text-[11.5px] font-bold tracking-wide uppercase">Stays behind</p>
            <ul className="grid gap-1.5 text-[13px]">
              {STAYS.map((item) => (
                <li key={item} className="flex gap-2">
                  <X className="text-subtle mt-0.5 size-3.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </StaggerItem>
        </Stagger>

        <Notice tone="danger">
          Switching deletes your CVplace account and profile straight away. This can&apos;t be undone.
        </Notice>

        {hasPassword && (
          <AppInput
            type="password"
            label="Your CVplace password"
            autoComplete="current-password"
            icon={Lock}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        )}

        <AppInput
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
          label={
            <>
              I agree to the Haya Drivers{" "}
              {termsUrl ? (
                <a href={termsUrl} target="_blank" rel="noreferrer" className="text-primary font-semibold underline">
                  terms
                </a>
              ) : (
                "terms"
              )}
            </>
          }
        />
      </div>
    </AppDialog>
  );
};
