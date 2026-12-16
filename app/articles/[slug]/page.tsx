import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleDetailPage } from "@/components/articles/article-pages";
import { ARTICLE_AUTHOR, ARTICLES, getArticle } from "@/lib/articles";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export const generateStaticParams = () => ARTICLES.map((article) => ({ slug: article.slug }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const article = getArticle((await params).slug);
  if (!article) return { title: "Article not found", robots: { index: false, follow: true } };

  const base = pageMetadata({
    path: `/articles/${article.slug}`,
    title: article.title,
    description: article.standfirst,
  });
  return {
    ...base,
    authors: [{ name: ARTICLE_AUTHOR }],
    openGraph: { ...base.openGraph, type: "article", publishedTime: article.published, authors: [ARTICLE_AUTHOR] },
  };
};

export default async function ArticleRoute({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.standfirst,
    datePublished: article.published,
    author: { "@type": "Organization", name: ARTICLE_AUTHOR, url: SITE_URL },
    publisher: { "@type": "Organization", name: ARTICLE_AUTHOR, logo: `${SITE_URL}/icon-512.png` },
    mainEntityOfPage: `${SITE_URL}/articles/${article.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ArticleDetailPage article={article} />
    </>
  );
}
