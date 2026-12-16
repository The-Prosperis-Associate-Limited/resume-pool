"use client";

import { ArrowRight, Clock } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { ArticleArt } from "@/components/illustrations/article-art";
import { AUDIENCE } from "@/lib/articles";
import { SPRING } from "@/lib/motion";
import type { Article } from "@/types/article";

interface Props {
  article: Article;
  minutes: number;
  published: string;
}

export const ArticleCard = function ({ article, minutes, published }: Props) {
  return (
    <motion.article whileHover={{ y: -4 }} transition={SPRING} className="h-full">
      <Link
        href={`/articles/${article.slug}`}
        className="group hover:shadow-card focus-visible:ring-ring/50 flex h-full flex-col overflow-hidden rounded-[22px] border bg-white shadow-xs transition-shadow duration-300 outline-none focus-visible:ring-[3px]"
      >
        <div className="bg-brand-50 relative grid h-36 place-items-center overflow-hidden border-b">
          <ArticleArt audience={article.audience} className="h-full w-auto" />
          <span className="text-brand-700 absolute top-3.5 left-3.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold shadow-xs">
            {AUDIENCE[article.audience].label}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5.5">
          <h3 className="text-[18px] leading-snug font-extrabold tracking-[-0.025em]">{article.title}</h3>
          <p className="text-muted-foreground mt-2 line-clamp-3 text-[14px] leading-relaxed">{article.standfirst}</p>
          <div className="text-subtle mt-auto flex items-center gap-3 pt-5 text-[12.5px] font-semibold">
            <span>{published}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" /> {minutes} min read
            </span>
            <ArrowRight className="text-primary ml-auto size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </motion.article>
  );
};
