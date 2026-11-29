import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import type { PublicStats } from "@/types/public";
import { HeroStage } from "./hero-stage";

const number = (value: number) => new Intl.NumberFormat("en-NG").format(value);

export const Hero = function ({ stats }: { stats: PublicStats | null }) {
  const pool = stats?.pool ?? null;
  const reviewHours = stats?.review_target_hours ?? 48;
  const proof = pool
    ? [
        { value: number(pool.live), label: "reviewed profiles" },
        { value: number(pool.states), label: pool.states === 1 ? "state covered" : "states covered" },
        { value: `< ${reviewHours}h`, label: "CV review time" },
      ]
    : [
        { value: "100%", label: "of CVs reviewed" },
        { value: "Free", label: "to browse" },
        { value: `< ${reviewHours}h`, label: "CV review time" },
      ];

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(800px_400px_at_85%_10%,rgb(20_184_166/0.14),transparent_60%),radial-gradient(600px_360px_at_0%_100%,rgb(245_158_11/0.1),transparent_60%)]">
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(#eef1f4_1px,transparent_1px),linear-gradient(90deg,#eef1f4_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_70%_30%,#000_10%,transparent_65%)] bg-[size:44px_44px] opacity-70"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-[72px] lg:pb-[88px]">
        <Reveal>
          <span className="text-ink-2 inline-flex items-center gap-2 rounded-full border bg-white py-1 pr-3 pl-1.5 text-[13px] font-semibold shadow-sm">
            <span className="bg-primary inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] text-white">
              <ShieldCheck className="size-3" /> Vetted
            </span>
            Every CV reviewed by the Prosperis team
          </span>
          <h1 className="mt-5 mb-4 text-[40px] leading-[1.05] font-extrabold tracking-[-0.035em] sm:text-5xl lg:text-[58px]">
            Hire from{" "}
            <em className="from-brand-600 to-brand-900 bg-gradient-to-r bg-clip-text text-transparent not-italic">
              reviewed CVs
            </em>
            , without posting a job.
          </h1>
          <p className="text-muted-foreground max-w-[540px] text-lg">
            Browse anonymised candidate profiles for free. Subscribe when you find people worth calling, and unlock
            their full CV and contact details in one click.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-xl px-6 text-base">
              <Link href="/pool">
                Browse talent <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-xl bg-white px-6 text-base">
              <Link href="/auth/signup?role=candidate">List my CV, it&rsquo;s free</Link>
            </Button>
          </div>
          <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-4">
            {proof.map((item) => (
              <div key={item.label}>
                <dt className="sr-only">{item.label}</dt>
                <dd className="text-[22px] font-extrabold tracking-tight tabular-nums">{item.value}</dd>
                <dd className="text-muted-foreground text-[13px]">{item.label}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <HeroStage pool={pool} />
      </div>
    </section>
  );
};
