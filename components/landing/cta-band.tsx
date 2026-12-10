import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";

export const CtaBand = function () {
  return (
    <div className="px-3 pb-6 sm:px-6">
      <Reveal
        inView
        className="band-bg dot-grid relative mx-auto max-w-300 overflow-hidden rounded-3xl px-5 py-14 text-center text-white *:relative sm:rounded-[32px] sm:py-18"
      >
        <h2 className="text-[28px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[44px]">
          Your next hire is already in the pool.
        </h2>
        <p className="text-brand-50/80 mx-auto mt-3.5 max-w-130 sm:text-base">
          Start searching now. You only pay when you&rsquo;re ready to call someone.
        </p>
        <div className="mt-7.5 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="white" className="group/cta max-sm:flex-1">
            <Link href="/pool">
              Browse talent <ArrowRight className="transition-transform group-hover/cta:translate-x-1" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="glass" className="max-sm:flex-1">
            <Link href="/auth/signup?role=candidate">List my CV, it&rsquo;s free</Link>
          </Button>
        </div>
      </Reveal>
    </div>
  );
};
