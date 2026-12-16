import { cacheLife } from "next/cache";
import type { PublicArticle } from "@/types/article";
import type { PublicPlan, PublicStats } from "@/types/public";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8090/api";

// An unreachable API degrades the landing page to its fixed copy instead of failing the build or the request.
const getPublic = async <T>(path: string): Promise<T | null> => {
  try {
    const response = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    return ((await response.json()) as { data: T }).data;
  } catch {
    return null;
  }
};

export const getPublicPlans = async () => {
  "use cache";
  cacheLife("minutes");
  return getPublic<PublicPlan[]>("/public/plans");
};

export const getPublicStats = async () => {
  "use cache";
  cacheLife("minutes");
  return getPublic<PublicStats>("/public/stats");
};

export const getPublicArticles = async () => {
  "use cache";
  cacheLife("minutes");
  return getPublic<PublicArticle[]>("/public/articles");
};

export const getPublicArticle = async (slug: string) => {
  "use cache";
  cacheLife("minutes");
  return getPublic<PublicArticle>(`/public/articles/${encodeURIComponent(slug)}`);
};
