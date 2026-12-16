import type { Metadata } from "next";
import { ArticlesIndexPage } from "@/components/articles/article-pages";
import { getPublicArticles } from "@/lib/public-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/articles",
  title: "Articles",
  description:
    "The Prosperis Associates Thought Leadership Series: practical articles on getting hired, growing a career and recruiting well in Nigeria.",
});

export default async function ArticlesRoute() {
  const articles = (await getPublicArticles()) ?? [];
  return <ArticlesIndexPage articles={articles} />;
}
