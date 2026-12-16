"use client";

import { ArrowRight, Clock } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { AUDIENCE, formatPublished } from "@/lib/articles";
import { SPRING } from "@/lib/motion";
import type { PublicArticle } from "@/types/article";
import { ArticleCover } from "./article-cover";

export const ArticleCard = function ({ article }: { article: PublicArticle }) {
  return (
    <motion.article whileHover={{ y: -4 }} transition={SPRING} className="h-full">
      <Link
        href={`/articles/${article.slug}`}
        className="group hover:shadow-card focus-visible:ring-ring/50 flex h-full flex-col overflow-hidden rounded-[22px] border bg-white shadow-xs transition-shadow duration-300 outline-none focus-visible:ring-[3px]"
      >
        <div className="relative">
          <ArticleCover cover={article} sizes="(min-width: 640px) 50vw, 100vw" className="h-40 border-b" />
          <span className="text-brand-700 absolute top-3.5 left-3.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold shadow-xs">
            {AUDIENCE[article.audience].label}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5.5">
          <h3 className="text-[18px] leading-snug font-extrabold tracking-[-0.025em]">{article.title}</h3>
          <p className="text-muted-foreground mt-2 line-clamp-3 text-[14px] leading-relaxed">{article.standfirst}</p>
          <div className="text-subtle mt-auto flex items-center gap-3 pt-5 text-[12.5px] font-semibold">
            <span>{formatPublished(article.published_at)}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" /> {article.read_minutes} min read
            </span>
            <ArrowRight className="text-primary ml-auto size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </motion.article>
  );
};
