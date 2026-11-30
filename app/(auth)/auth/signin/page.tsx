import type { Metadata } from "next";
import { Suspense } from "react";
import { SigninForm } from "@/components/auth/signin-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/auth/signin",
    title: "Sign in",
    description:
      "Sign in to CVplace to manage your CV, or to search, shortlist and unlock reviewed CVs for your company.",
  }),
  robots: { index: true, follow: true },
};

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SigninForm surface="main" />
    </Suspense>
  );
}
