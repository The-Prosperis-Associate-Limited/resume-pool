"use client";

import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { AUDIENCE } from "@/lib/articles";
import { cn } from "@/lib/utils";
import type { Article, ArticleReader } from "@/types/article";
import { ArticleCard } from "./article-card";

type Filter = "all" | ArticleReader;

export interface ListedArticle {
  article: Article;
  minutes: number;
  published: string;
}

interface Props {
  items: ListedArticle[];
  filterable?: boolean;
}

export const ArticleList = function ({ items, filterable = true }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = items.filter((item) => filter === "all" || AUDIENCE[item.article.audience].reader === filter);
  const count = (reader: ArticleReader) =>
    items.filter((item) => AUDIENCE[item.article.audience].reader === reader).length;

  return (
    <div className="grid gap-6">
      {filterable && (
        <div className="-mx-4 scrollbar-none overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <AppTabs<Filter>
            value={filter}
            onValueChange={setFilter}
            tabs={[
              { value: "all", label: "All articles", count: items.length },
              { value: "candidates", label: "For candidates", count: count("candidates") },
              { value: "employers", label: "For employers", count: count("employers") },
            ]}
          />
        </div>
      )}
      <Stagger key={filter} step={0.06} className={cn("grid gap-5 sm:grid-cols-2", !filterable && "lg:grid-cols-3")}>
        {shown.map((item) => (
          <StaggerItem key={item.article.slug} className="h-full">
            <ArticleCard {...item} />
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
};
