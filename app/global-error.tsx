"use client";

import "./globals.css";
import { jakarta } from "@/app/_lib/fonts";
import { ErrorState } from "@/components/shared/error-state";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`h-full antialiased ${jakarta.variable}`}>
      <body className="bg-page font-sans antialiased">
        <main className="grid min-h-dvh content-center px-4 py-10">
          <ErrorState error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
