"use client";

import { Logo } from "@/components/shared/logo";
import { ErrorState } from "@/components/shared/error-state";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="bg-page grid min-h-dvh content-center gap-8 px-4 py-10">
      <Logo className="mx-auto" />
      <ErrorState error={error} retry={retry} />
    </main>
  );
}
