"use client";

import { FileText, Lock, Unlock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnlockGate } from "@/hooks/use-unlock-gate";
import { cn } from "@/lib/utils";
import { UnlockDialog } from "./unlock-dialog";

type Variant = "default" | "white";

interface Props {
  publicRef: string;
  title: string;
  unlocked: boolean;
  onUnlocked: (left: number) => void;
  size?: "sm" | "default" | "lg";
  variant?: Variant;
  showLeft?: boolean;
  className?: string;
  hired?: boolean;
}

export const UnlockButton = function ({
  publicRef,
  title,
  unlocked,
  onUnlocked,
  size = "default",
  variant = "default",
  showLeft,
  className,
  hired,
}: Props) {
  const gate = useUnlockGate();
  const [open, setOpen] = useState(false);
  const fullCv = `/dashboard/unlocked/${publicRef}`;

  if (unlocked) {
    return (
      <Button asChild size={size} variant={variant === "white" ? "white" : "outline"} className={className}>
        <Link href={fullCv}>
          <FileText /> Open CV
        </Link>
      </Button>
    );
  }

  if (gate.state === "loading") {
    return <Skeleton className={cn(size === "sm" ? "h-8 w-24" : "h-10 w-36", "rounded-[11px]", className)} />;
  }

  if (gate.state === "other-role") return null;

  if (gate.state === "guest") {
    return (
      <Button asChild size={size} variant={variant} className={className}>
        <Link href="/auth/signup?role=client">
          <Unlock /> {size === "sm" ? "Unlock" : "Sign up to unlock"}
        </Link>
      </Button>
    );
  }

  if (gate.state === "no-plan") {
    const reviewing = gate.summary.open?.status === "PAYMENT_REVIEW";
    return (
      <Button asChild size={size} variant={variant} className={className}>
        <Link href="/dashboard/billing">
          <Unlock />
          {size === "sm" ? "Unlock" : reviewing ? "Payment in review" : "Choose a plan to unlock"}
        </Link>
      </Button>
    );
  }

  if (gate.state === "exhausted") {
    return (
      <Button size={size} variant={variant} disabled className={className}>
        <Lock /> {size === "sm" ? "None left" : "No unlocks left today"}
      </Button>
    );
  }

  return (
    <>
      <Button size={size} variant={variant} className={className} onClick={() => setOpen(true)}>
        <Unlock /> {showLeft ? `Unlock CV · ${gate.quota.left} left today` : size === "sm" ? "Unlock" : "Unlock CV"}
      </Button>
      <UnlockDialog
        isOpen={open}
        onOpenChange={setOpen}
        publicRef={publicRef}
        title={title}
        quota={gate.quota}
        onUnlocked={onUnlocked}
        hired={hired}
      />
    </>
  );
};
