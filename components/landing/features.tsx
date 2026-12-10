import { AnonymityArt, FreshArt, HideArt, ReviewArt } from "@/components/illustrations/trust-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

const FEATURES = [
  {
    art: ReviewArt,
    title: "Every CV is checked by a person",
    body: "Nothing enters the pool until a person at Prosperis approves it. No fakes, no duplicates, no blank PDFs.",
    className: "lg:col-span-7 bg-linear-to-br from-brand-50 to-white to-60%",
  },
  {
    art: AnonymityArt,
    title: "Anonymous until unlocked",
    body: "Previews show the work, not the person. Names, employers and contacts stay hidden until a subscribed company unlocks.",
    className: "lg:col-span-5 bg-white",
  },
  {
    art: HideArt,
    title: "Your employer never finds out",
    body: "Candidates can block named companies, so their current employer never sees they're looking.",
    className: "lg:col-span-5 bg-white",
  },
  {
    art: FreshArt,
    title: "A pool that stays fresh",
    body: "Hired and inactive profiles leave the pool, so you're not calling people who've moved on.",
    className: "band-bg lg:col-span-7 border-0 text-white [&_p]:text-brand-50/75",
  },
];

export const Features = function () {
  return (
    <section id="why" className="bg-page scroll-mt-20 px-4 py-20 sm:px-6 lg:py-25">
      <div className="mx-auto max-w-300">
        <SectionHead kicker="Why CVplace" title="Built so both sides can trust it" />
        <Stagger inView step={0.08} className="grid gap-4.5 lg:grid-cols-12">
          {FEATURES.map(({ art: Art, title, body, className }) => (
            <StaggerItem
              key={title}
              className={cn(
                "ease-smooth hover:shadow-card rounded-3xl border p-7 transition-[transform,box-shadow] duration-400 hover:-translate-y-1",
                className,
              )}
            >
              <div className="flex h-32.5 items-center">
                <Art />
              </div>
              <h3 className="mt-4.5 text-[19px] font-bold">{title}</h3>
              <p className="text-muted-foreground mt-2 max-w-105 text-sm">{body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};
