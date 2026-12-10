"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useViewerRole } from "@/hooks/use-viewer-role";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

const HOME: Record<UserRole, string> = { CANDIDATE: "/candidate", CLIENT: "/dashboard", ADMIN: "/admin" };

const CTA = {
  browse: { href: "/pool", label: "Browse talent" },
  hire: { href: "/auth/signup?role=client", label: "Hire talent" },
} as const;

interface Props {
  cta?: keyof typeof CTA;
  stacked?: boolean;
  onNavigate?: () => void;
}

export const HeaderActions = function ({ cta = "browse", stacked, onNavigate }: Props) {
  const role = useViewerRole();
  const wide = cn(stacked && "flex-1");

  if (role === undefined) return <Skeleton className="h-10 w-44 rounded-[11px]" />;

  if (role) {
    return (
      <Button asChild className={wide}>
        <Link href={HOME[role]} onClick={onNavigate}>
          My account
        </Link>
      </Button>
    );
  }

  return (
    <>
      <Button asChild variant={stacked ? "outline" : "ghost"} className={wide}>
        <Link href="/auth/signin" onClick={onNavigate}>
          Sign in
        </Link>
      </Button>
      <Button asChild className={wide}>
        <Link href={CTA[cta].href} onClick={onNavigate}>
          {CTA[cta].label}
        </Link>
      </Button>
    </>
  );
};
