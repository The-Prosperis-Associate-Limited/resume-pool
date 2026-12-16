import { cacheLife } from "next/cache";
import type { PublicArticle } from "@/types/article";
import type { PublicPlan, PublicStats } from "@/types/public";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8090/api";

type Fetched<T> = { ok: true; data: T | null } | { ok: false };

const fetchOnce = async <T>(path: string): Promise<Fetched<T>> => {
  try {
    const response = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(6000) });
    if (response.status === 404) return { ok: true, data: null };
    if (!response.ok) return { ok: false };
    return { ok: true, data: ((await response.json()) as { data: T }).data };
  } catch {
    return { ok: false };
  }
};

// An unreachable API degrades the page to its fixed copy instead of failing the build or the request.
const getPublic = async <T>(path: string): Promise<T | null> => {
  let result = await fetchOnce<T>(path);
  if (!result.ok) result = await fetchOnce<T>(path);

  // A failure is kept for seconds, not minutes, so one slow API call does not blank the page for every visitor.
  if (result.ok) cacheLife("minutes");
  else cacheLife({ stale: 300, revalidate: 15, expire: 300 });

  return result.ok ? result.data : null;
};

export const getPublicPlans = async () => {
  "use cache";
  return getPublic<PublicPlan[]>("/public/plans");
};

export const getPublicStats = async () => {
  "use cache";
  return getPublic<PublicStats>("/public/stats");
};

export const getPublicArticles = async () => {
  "use cache";
  return getPublic<PublicArticle[]>("/public/articles");
};

export const getPublicArticle = async (slug: string) => {
  "use cache";
  return getPublic<PublicArticle>(`/public/articles/${encodeURIComponent(slug)}`);
};
