import type { Metadata } from "next";
import { Suspense } from "react";
import { SigninForm } from "@/components/auth/signin-form";

export const metadata: Metadata = { title: "Admin sign in" };

export default function AdminSignInPage() {
  return (
    <Suspense fallback={null}>
      <SigninForm surface="admin" />
    </Suspense>
  );
}
