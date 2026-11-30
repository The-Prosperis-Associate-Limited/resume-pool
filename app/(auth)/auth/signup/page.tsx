import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth/signup-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/auth/signup",
    title: "Create an account",
    description:
      "List your CV on CVplace for free, or create a company account to browse reviewed CVs and unlock the ones you want.",
  }),
  robots: { index: true, follow: true },
};

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
