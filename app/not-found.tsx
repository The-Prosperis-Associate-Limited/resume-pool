import { Home, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LostPageArt } from "@/components/illustrations/empty-art";
import { Reveal } from "@/components/motion/motion-primitives";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="bg-page grid min-h-dvh content-center gap-8 px-4 py-10">
      <Logo className="mx-auto" />
      <Reveal className="bg-card mx-auto grid w-full max-w-lg place-items-center gap-4 rounded-[22px] border px-6 py-12 text-center shadow-sm">
        <LostPageArt className="h-28 w-40" />
        <div>
          <p className="text-primary text-xs font-bold tracking-[0.12em] uppercase">404</p>
          <h1 className="mt-1 text-xl font-extrabold tracking-[-0.03em]">We couldn&apos;t find that page</h1>
          <p className="text-muted-foreground mx-auto mt-1.5 max-w-sm text-sm">
            The link may be old, or the profile may have left the pool. Search the pool or head back to the start.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/pool">
              <Search /> Search the pool
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">
              <Home /> Back to the start
            </Link>
          </Button>
        </div>
      </Reveal>
    </main>
  );
}
