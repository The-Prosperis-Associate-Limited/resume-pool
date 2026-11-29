"use client";

import { HeaderActions } from "@/components/layout/header-actions";
import { Logo } from "@/components/shared/logo";

export const PublicShell = function ({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-page min-h-dvh">
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo href="/" />
          <nav className="flex items-center gap-1.5">
            <HeaderActions />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
    </div>
  );
};
