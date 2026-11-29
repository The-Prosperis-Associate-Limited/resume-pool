import { Building2, EyeOff, ShieldCheck, Zap } from "lucide-react";
import { SectionHead } from "./section-head";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Every CV is reviewed",
    body: "Nothing enters the pool until a person at Prosperis approves it. No fakes, no duplicates, no blank PDFs.",
  },
  {
    icon: EyeOff,
    title: "Private until unlocked",
    body: "Previews show the work, not the person. Names, employers and contacts stay hidden until a subscribed company unlocks.",
  },
  {
    icon: Building2,
    title: "Hide from your employer",
    body: "Candidates can block named companies, so their current employer never sees they're looking.",
  },
  {
    icon: Zap,
    title: "Always current",
    body: "Hired and inactive profiles leave the pool, so you're not calling people who've moved on.",
  },
];

export const Features = function () {
  return (
    <section id="why" className="scroll-mt-20 px-4 pb-20 sm:px-6 lg:pb-24">
      <div className="mx-auto max-w-7xl">
        <SectionHead kicker="Why CVplace" title="Built so both sides can trust it" />
        <div className="grid gap-px overflow-hidden rounded-[20px] border bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-white p-7">
              <span className="bg-brand-50 text-primary mb-4 grid size-11 place-items-center rounded-xl">
                <Icon className="size-5" />
              </span>
              <h3 className="mb-2 font-bold">{title}</h3>
              <p className="text-muted-foreground text-sm">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
