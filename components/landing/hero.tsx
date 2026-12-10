import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import type { PublicStats } from "@/types/public";
import { HeroStage } from "./hero-stage";
import { HeroUnderline } from "./hero-underline";

export const Hero = function ({ stats }: { stats: PublicStats | null }) {
  const pool = stats?.pool ?? null;
  const reviewHours = stats?.review_target_hours ?? 48;
  const proof: { value: React.ReactNode; label: string }[] = pool
    ? [
        { value: <CountUp value={pool.live} />, label: "reviewed profiles" },
        { value: <CountUp value={pool.states} />, label: pool.states === 1 ? "state covered" : "states covered" },
        { value: `< ${reviewHours}h`, label: "CV review time" },
      ]
    : [
        { value: "100%", label: "of CVs reviewed" },
        { value: "Free", label: "to browse" },
        { value: `< ${reviewHours}h`, label: "CV review time" },
      ];

  return (
    <section className="hero-bg relative -mt-16 overflow-hidden pt-16 sm:-mt-17.5 sm:pt-17.5">
      <div className="relative z-10 mx-auto grid max-w-300 items-center gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:pt-14 lg:pb-20">
        <div>
          <Reveal>
            <span className="text-ink-2 inline-flex items-center gap-2.5 rounded-full border bg-white py-1 pr-3.5 pl-1 text-[12.5px] font-semibold shadow-xs">
              <span className="bg-primary inline-flex items-center gap-1 rounded-full px-2.25 py-0.75 text-[11.5px] text-white">
                <ShieldCheck className="size-3" /> Vetted
              </span>
              Every CV reviewed by the Prosperis team
            </span>
          </Reveal>
          <Reveal delay={0.07}>
            <h1 className="mt-5.5 text-[38px] leading-[1.03] font-extrabold tracking-[-0.045em] sm:text-5xl lg:text-[60px]">
              Hire from{" "}
              <em className="text-primary relative whitespace-nowrap not-italic">
                reviewed CVs
                <HeroUnderline />
              </em>
              , without posting a job.
            </h1>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-muted-foreground mt-5 max-w-130 text-[15.5px] sm:text-[17px]">
              Browse anonymised candidate profiles for free. Subscribe when you find people worth calling, and unlock
              their full CV and contact details in one click.
            </p>
          </Reveal>
          <Reveal delay={0.21} className="mt-7.5 flex flex-wrap gap-3">
            <Button asChild size="lg" className="group/cta max-sm:flex-1">
              <Link href="/pool">
                Browse talent <ArrowRight className="transition-transform group-hover/cta:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="max-sm:flex-1">
              <Link href="/auth/signup?role=candidate">List my CV, it&rsquo;s free</Link>
            </Button>
          </Reveal>
          <Reveal delay={0.28}>
            <dl className="mt-10 flex flex-wrap gap-x-9 gap-y-4 border-t border-dashed pt-6.5">
              {proof.map((item) => (
                <div key={item.label}>
                  <dt className="sr-only">{item.label}</dt>
                  <dd className="text-[22px] font-extrabold tracking-[-0.04em] tabular-nums sm:text-[26px]">
                    {item.value}
                  </dd>
                  <dd className="text-muted-foreground text-[12.5px] font-semibold">{item.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          <HeroStage pool={pool} />
        </Reveal>
      </div>
    </section>
  );
};
