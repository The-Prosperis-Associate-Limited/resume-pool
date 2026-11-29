"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { InviteAcceptForm } from "@/components/auth/invite-accept-form";

const Invite = function () {
  const { token } = useParams<{ token: string }>();
  return <InviteAcceptForm token={token} />;
};

export default function InvitePage() {
  return (
    <Suspense fallback={null}>
      <Invite />
    </Suspense>
  );
}
