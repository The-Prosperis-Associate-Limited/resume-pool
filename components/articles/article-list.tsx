"use client";

import { Newspaper } from "lucide-react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { AUDIENCE } from "@/lib/articles";
import { cn } from "@/lib/utils";
import type { ArticleReader, PublicArticle } from "@/types/article";
import { ArticleCard } from "./article-card";

type Filter = "all" | ArticleReader;

interface Props {
  articles: PublicArticle[];
  filterable?: boolean;
}

export const ArticleList = function ({ articles, filterable = true }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = articles.filter((article) => filter === "all" || AUDIENCE[article.audience].reader === filter);
  const count = (reader: ArticleReader) =>
    articles.filter((article) => AUDIENCE[article.audience].reader === reader).length;

  if (!articles.length) {
    return (
      <EmptyState
        icon={Newspaper}
        title="No articles yet"
        description="The first articles in the series are on their way. Check back soon."
      />
    );
  }

  return (
    <div className="grid gap-6">
      {filterable && (
        <div className="-mx-4 scrollbar-none overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <AppTabs<Filter>
            value={filter}
            onValueChange={setFilter}
            tabs={[
              { value: "all", label: "All articles", count: articles.length },
              { value: "candidates", label: "For candidates", count: count("candidates") },
              { value: "employers", label: "For employers", count: count("employers") },
            ]}
          />
        </div>
      )}
      <Stagger key={filter} step={0.06} className={cn("grid gap-5 sm:grid-cols-2", !filterable && "lg:grid-cols-3")}>
        {shown.map((article) => (
          <StaggerItem key={article.slug} className="h-full">
            <ArticleCard article={article} />
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
};
