import { FileWarning } from "lucide-react";
import Link from "next/link";
import { LandingHeader } from "@/components/landing/landing-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { Reveal } from "@/components/motion/motion-primitives";
import { LegalToc } from "./legal-toc";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

interface Props {
  title: string;
  lead: string;
  updated: string;
  sections: LegalSection[];
  sibling: { href: string; label: string };
}

export const LegalPage = function ({ title, lead, updated, sections, sibling }: Props) {
  return (
    <div className="bg-page flex min-h-dvh flex-col">
      <LandingHeader />
      <main className="flex-1">
        <div className="hero-bg relative -mt-16 overflow-hidden border-b pt-16 sm:-mt-17.5 sm:pt-17.5">
          <Reveal className="relative z-10 mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-14">
            <p className="text-primary text-xs font-bold tracking-widest uppercase">Legal</p>
            <h1 className="mt-2.5 text-[32px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[44px]">
              {title}
            </h1>
            <p className="text-ink-2 mt-3 max-w-2xl text-[15.5px] sm:text-[17px]">{lead}</p>
            <p className="text-muted-foreground mt-4 text-[13px]">
              Last updated {updated} ·{" "}
              <Link href={sibling.href} className="text-primary font-semibold hover:underline">
                {sibling.label}
              </Link>
            </p>
          </Reveal>
        </div>

        <div className="mx-auto grid max-w-300 grid-cols-[minmax(0,1fr)] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-faint mb-2.5 px-2.5 text-[11px] font-bold tracking-widest uppercase">On this page</p>
              <LegalToc sections={sections.map(({ id, title: label }) => ({ id, title: label }))} />
            </div>
          </nav>

          <Reveal className="grid grid-cols-[minmax(0,1fr)] gap-8 rounded-[22px] border bg-white p-6 shadow-sm sm:p-9">
            <div
              role="note"
              className="bg-warn-50 flex items-start gap-3 rounded-[14px] border border-amber-200/70 p-3.5 text-[13px] text-amber-950"
            >
              <span className="text-warn grid size-8 shrink-0 place-items-center rounded-[10px] bg-white shadow-xs">
                <FileWarning className="size-4" />
              </span>
              <p className="self-center">
                <b>Draft pending legal review.</b> This text describes how CVplace works today, but it has not yet been
                reviewed by a lawyer and may change before launch. Anything marked in square brackets is still to be
                confirmed.
              </p>
            </div>

            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="text-xl font-extrabold tracking-[-0.03em]">
                  <span className="text-primary">{index + 1}.</span> {section.title}
                </h2>
                <div className="text-ink-2 [&_li]:marker:text-brand-300 mt-3 grid gap-3 text-[15px] leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
                  {section.body}
                </div>
              </section>
            ))}
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};
