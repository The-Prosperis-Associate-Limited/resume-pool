import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/articles";
import { LEGAL_UPDATED_ISO } from "@/lib/legal";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/pool`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/articles`, changeFrequency: "weekly", priority: 0.6 },
    ...ARTICLES.map((article) => ({
      url: `${SITE_URL}/articles/${article.slug}`,
      lastModified: article.published,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    { url: `${SITE_URL}/auth/signup`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/auth/signin`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, lastModified: LEGAL_UPDATED_ISO, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: LEGAL_UPDATED_ISO, changeFrequency: "yearly", priority: 0.3 },
  ];
}
