import { FileWarning } from "lucide-react";
import Link from "next/link";
import { LandingHeader } from "@/components/landing/landing-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { Reveal } from "@/components/motion/motion-primitives";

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
    <div className="flex min-h-dvh flex-col bg-white">
      <LandingHeader />
      <main className="flex-1">
        <div className="bg-page border-b">
          <Reveal className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
            <p className="text-primary text-sm font-bold tracking-wide uppercase">Legal</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
            <p className="text-ink-2 mt-3 max-w-2xl text-base sm:text-lg">{lead}</p>
            <p className="text-muted-foreground mt-4 text-sm">
              Last updated {updated} ·{" "}
              <Link href={sibling.href} className="text-primary font-semibold hover:underline">
                {sibling.label}
              </Link>
            </p>
          </Reveal>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-muted-foreground mb-2 text-xs font-bold tracking-wide uppercase">On this page</p>
              <ol className="grid gap-0.5 text-sm">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="text-ink-2 hover:bg-page hover:text-foreground block rounded-lg px-2 py-1.5 transition-colors"
                    >
                      {index + 1}. {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="grid grid-cols-[minmax(0,1fr)] gap-8">
            <div
              role="note"
              className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <FileWarning className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <p>
                <b>Draft pending legal review.</b> This text describes how CVplace works today, but it has not yet been
                reviewed by a lawyer and may change before launch. Anything marked in square brackets is still to be
                confirmed.
              </p>
            </div>

            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="text-xl font-extrabold tracking-tight">
                  {index + 1}. {section.title}
                </h2>
                <div className="text-ink-2 mt-3 grid gap-3 text-[15px] leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
                  {section.body}
                </div>
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};
