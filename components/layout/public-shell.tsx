"use client";

import { LandingHeader } from "@/components/landing/landing-header";

export const PublicShell = function ({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-page relative min-h-dvh">
      <div aria-hidden className="surface-glow pointer-events-none absolute inset-x-0 top-0 h-85" />
      <LandingHeader sections={false} cta="hire" wide />
      <main className="relative mx-auto max-w-340 px-4 pt-4 pb-12 sm:px-6 lg:pt-6">{children}</main>
    </div>
  );
};
