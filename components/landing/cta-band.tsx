import Link from "next/link";
import { Reveal } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";

export const CtaBand = function () {
  return (
    <div className="px-4 py-20 sm:px-6 lg:py-24">
      <Reveal className="from-brand-700 to-brand-900 relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[28px] bg-gradient-to-br p-8 text-white sm:p-14">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(600px_300px_at_100%_0%,rgb(94_234_212/0.35),transparent_60%)]"
        />
        <div className="relative max-w-[560px]">
          <h2 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[34px]">
            Looking for work? Let companies come to you.
          </h2>
          <p className="text-art-muted mt-2.5">Listing your CV is free. It takes about 10 minutes.</p>
        </div>
        <div className="relative flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="bg-highlight h-12 rounded-xl px-6 text-base text-slate-950 hover:bg-amber-400"
          >
            <Link href="/auth/signup?role=candidate">List my CV</Link>
          </Button>
          <Button asChild size="lg" className="h-12 rounded-xl bg-white/12 px-6 text-base text-white hover:bg-white/20">
            <Link href="/auth/signup?role=client">I&rsquo;m hiring</Link>
          </Button>
        </div>
      </Reveal>
    </div>
  );
};
