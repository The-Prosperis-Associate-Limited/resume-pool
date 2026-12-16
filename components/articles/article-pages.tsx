import { ArrowRight, Building2, FileCheck2 } from "lucide-react";
import Link from "next/link";
import { LandingHeader } from "@/components/landing/landing-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { LegalToc } from "@/components/legal/legal-toc";
import { Reveal } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import { ARTICLE_AUTHOR, ARTICLE_SERIES, articleHeadings, AUDIENCE } from "@/lib/articles";
import type { ArticleReader, PublicArticle } from "@/types/article";
import { ArticleBody } from "./article-body";
import { ArticleHero } from "./article-hero";
import { ArticleList } from "./article-list";

const Hero = function ({ children }: { children: React.ReactNode }) {
  return (
    <div className="hero-bg relative -mt-16 overflow-hidden border-b pt-16 sm:-mt-17.5 sm:pt-17.5">
      <Reveal className="relative z-10 mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-14">{children}</Reveal>
    </div>
  );
};

const Shell = function ({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-page flex min-h-dvh flex-col">
      <LandingHeader current="/articles" />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
};

export const ArticlesIndexPage = function ({ articles }: { articles: PublicArticle[] }) {
  return (
    <Shell>
      <Hero>
        <p className="text-primary text-xs font-bold tracking-widest uppercase">Articles</p>
        <h1 className="mt-2.5 text-[32px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[44px]">
          {ARTICLE_SERIES}
        </h1>
        <p className="text-ink-2 mt-3 max-w-2xl text-[15.5px] sm:text-[17px]">
          Practical writing from {ARTICLE_AUTHOR} on getting hired, growing a career and recruiting well in Nigeria.
        </p>
      </Hero>
      <div className="mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-12">
        <ArticleList articles={articles} />
      </div>
    </Shell>
  );
};

const CTA: Record<
  ArticleReader,
  { icon: React.ElementType; title: string; body: string; href: string; label: string }
> = {
  candidates: {
    icon: FileCheck2,
    title: "Let employers find you",
    body: "List your CV on CVplace for free. We review it, then companies browse it without you applying to each one.",
    href: "/auth/signup?role=candidate",
    label: "List your CV free",
  },
  employers: {
    icon: Building2,
    title: "Hire from reviewed CVs",
    body: "Browse anonymised CVs that our team has already reviewed, free and without posting a job.",
    href: "/pool",
    label: "Browse talent",
  },
};

export const ArticleCta = function ({ reader }: { reader: ArticleReader }) {
  const { icon: Icon, title, body, href, label } = CTA[reader];
  return (
    <div className="rounded-[18px] border bg-white p-5 shadow-xs">
      <span className="bg-brand-50 text-primary grid size-10 place-items-center rounded-[12px]">
        <Icon className="size-5" />
      </span>
      <h2 className="mt-3.5 text-[16px] font-extrabold tracking-[-0.02em]">{title}</h2>
      <p className="text-muted-foreground mt-1.5 text-[13.5px] leading-relaxed">{body}</p>
      <Button asChild className="mt-4 w-full">
        <Link href={href}>
          {label} <ArrowRight />
        </Link>
      </Button>
    </div>
  );
};

interface DetailProps {
  article: PublicArticle & { body: NonNullable<PublicArticle["body"]> };
  more: PublicArticle[];
}

export const ArticleDetailPage = function ({ article, more }: DetailProps) {
  const headings = articleHeadings(article.body);

  return (
    <Shell>
      <Hero>
        <ArticleHero
          title={article.title}
          standfirst={article.standfirst}
          audience={article.audience}
          author={article.author_name}
          published={article.published_at}
          minutes={article.read_minutes}
          cover={article}
        />
      </Hero>

      <div className="mx-auto grid max-w-300 grid-cols-[minmax(0,1fr)] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Reveal className="min-w-0 rounded-[22px] border bg-white p-5.5 shadow-sm sm:p-10">
          <article className="mx-auto max-w-170">
            <ArticleBody blocks={article.body} />
            <p className="text-subtle mt-10 border-t pt-5 text-[13px]">
              Part of the {ARTICLE_SERIES} by {ARTICLE_AUTHOR}.
            </p>
          </article>
        </Reveal>

        <aside className="grid content-start gap-5">
          <div className="grid gap-5 lg:sticky lg:top-24">
            {headings.length > 0 && (
              <nav
                aria-label="In this article"
                className="hidden rounded-[18px] border bg-white p-3 shadow-xs lg:block"
              >
                <p className="text-subtle mb-2 px-2.5 pt-1 text-[11px] font-bold tracking-widest uppercase">
                  In this article
                </p>
                <LegalToc sections={headings} />
              </nav>
            )}
            <ArticleCta reader={AUDIENCE[article.audience].reader} />
          </div>
        </aside>
      </div>

      {more.length > 0 && (
        <section className="mx-auto max-w-300 px-4 pb-6 sm:px-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-[22px] font-extrabold tracking-[-0.03em] sm:text-[26px]">More from the series</h2>
            <Link href="/articles" className="text-primary text-[13.5px] font-semibold hover:underline">
              All articles
            </Link>
          </div>
          <ArticleList articles={more} filterable={false} />
        </section>
      )}
    </Shell>
  );
};
