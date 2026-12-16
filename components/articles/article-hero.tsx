import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/illustrations/brand-mark";
import { AUDIENCE, formatPublished } from "@/lib/articles";
import type { ArticleCover as Cover, ArticleAudience } from "@/types/article";
import { ArticleCover } from "./article-cover";

interface Props {
  title: string;
  standfirst: string;
  audience: ArticleAudience;
  author: string;
  published: string | null;
  minutes: number;
  cover: Cover;
  backHref?: string;
}

export const ArticleHero = function ({
  title,
  standfirst,
  audience,
  author,
  published,
  minutes,
  cover,
  backHref = "/articles",
}: Props) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-muted-foreground flex items-center gap-2 text-[13px] font-semibold">
        <Link href={backHref} className="hover:text-primary inline-flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="size-3.5" /> Articles
        </Link>
        <span aria-hidden>/</span>
        <span className="text-primary">{AUDIENCE[audience].label}</span>
      </nav>
      <div className="mt-5 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <h1 className="max-w-3xl text-[30px] leading-[1.12] font-extrabold tracking-[-0.04em] break-words sm:text-[42px]">
            {title}
          </h1>
          {standfirst && (
            <p className="text-ink-2 mt-3.5 max-w-2xl text-[16px] leading-relaxed sm:text-[18px]">{standfirst}</p>
          )}
          <div className="text-muted-foreground mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-semibold">
            <span className="text-foreground inline-flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-[10px] border bg-white shadow-xs">
                <BrandMark className="size-4.5" />
              </span>
              {author}
            </span>
            {published ? <time dateTime={published}>{formatPublished(published)}</time> : <span>Not published</span>}
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" /> {minutes} min read
            </span>
          </div>
        </div>
        <ArticleCover
          cover={cover}
          sizes="(min-width: 1024px) 320px, 100vw"
          priority
          className="aspect-[1600/840] w-full rounded-[22px] border shadow-xs lg:aspect-auto lg:h-48"
        />
      </div>
    </>
  );
};
