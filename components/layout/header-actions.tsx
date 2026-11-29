"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useViewerRole } from "@/hooks/use-viewer-role";
import type { UserRole } from "@/types/auth";

const HOME: Record<UserRole, string> = { CANDIDATE: "/candidate", CLIENT: "/dashboard", ADMIN: "/admin" };

export const HeaderActions = function () {
  const role = useViewerRole();

  if (role === undefined) return <Skeleton className="h-9 w-40 rounded-lg" />;

  if (role) {
    return (
      <Button asChild size="sm" className="rounded-lg">
        <Link href={HOME[role]}>My account</Link>
      </Button>
    );
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="rounded-lg">
        <Link href="/auth/signin">Sign in</Link>
      </Button>
      <Button asChild size="sm" className="rounded-lg">
        <Link href="/auth/signup?role=client">Hire talent</Link>
      </Button>
    </>
  );
};
