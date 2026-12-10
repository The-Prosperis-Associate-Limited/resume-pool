import type { Metadata } from "next";
import { Suspense } from "react";
import { EmailVerifiedView } from "@/components/auth/email-verified-view";

export const metadata: Metadata = { title: "Email verified" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <EmailVerifiedView />
    </Suspense>
  );
}
