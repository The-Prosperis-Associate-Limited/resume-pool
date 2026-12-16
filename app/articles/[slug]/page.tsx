import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleDetailPage } from "@/components/articles/article-pages";
import { ARTICLE_AUTHOR } from "@/lib/articles";
import { getPublicArticle, getPublicArticles } from "@/lib/public-data";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

const SERIES_IMAGE = `${SITE_URL}/articles/opengraph-image.png`;

// Cache Components needs at least one param to check the route at build time, even when the API is down.
export const generateStaticParams = async () => {
  const articles = await getPublicArticles();
  return articles?.length ? articles.map((article) => ({ slug: article.slug })) : [{ slug: "series" }];
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const article = await getPublicArticle((await params).slug);
  if (!article) return { title: "Article not found", robots: { index: false, follow: true } };

  const base = pageMetadata({
    path: `/articles/${article.slug}`,
    title: article.title,
    description: article.standfirst,
  });
  const image = { url: article.cover_image_url ?? SERIES_IMAGE, width: 1200, height: 630, alt: article.title };
  return {
    ...base,
    authors: [{ name: article.author_name }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      authors: [article.author_name],
      images: [image],
    },
    twitter: { ...base.twitter, images: [image] },
  };
};

export default async function ArticleRoute({ params }: Props) {
  const { slug } = await params;
  const [article, all] = await Promise.all([getPublicArticle(slug), getPublicArticles()]);
  if (!article?.body) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.standfirst,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    image: article.cover_image_url ?? SERIES_IMAGE,
    author: { "@type": "Organization", name: article.author_name, url: SITE_URL },
    publisher: { "@type": "Organization", name: ARTICLE_AUTHOR, logo: `${SITE_URL}/icon-512.png` },
    mainEntityOfPage: `${SITE_URL}/articles/${article.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ArticleDetailPage
        article={{ ...article, body: article.body }}
        more={(all ?? []).filter((other) => other.slug !== article.slug).slice(0, 3)}
      />
    </>
  );
}
