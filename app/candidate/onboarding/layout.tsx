import { Loader2 } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingShell } from "@/components/onboarding/onboarding-shell";

export const metadata: Metadata = { title: "Build your profile" };

const Spinner = function () {
  return (
    <div className="bg-page grid min-h-dvh place-items-center">
      <Loader2 className="text-primary size-7 animate-spin" />
    </div>
  );
};

// useFieldArray mints ids with crypto.randomUUID while rendering, so the steps stream behind a boundary.
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Spinner />}>
      <OnboardingShell>
        <Suspense fallback={<Loader2 className="text-primary mx-auto my-16 size-6 animate-spin" />}>
          {children}
        </Suspense>
      </OnboardingShell>
    </Suspense>
  );
}
