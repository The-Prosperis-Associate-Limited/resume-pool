import type { Article, ArticleAudience, ArticleBlock, ArticleReader } from "@/types/article";
import { buildingACareer } from "./are-you-building-a-career";
import { recruitersDilemma } from "./the-recruiters-dilemma";
import { applicantsWishRecruitersKnew } from "./what-applicants-wish-recruiters-knew";
import { degreeStartingPoint } from "./your-degree-is-a-starting-point";

export const ARTICLE_SERIES = "Thought Leadership Series";

export const ARTICLE_AUTHOR = "Prosperis Associates";

export const ARTICLES: Article[] = [
  degreeStartingPoint,
  buildingACareer,
  recruitersDilemma,
  applicantsWishRecruitersKnew,
];

export const AUDIENCE: Record<ArticleAudience, { label: string; reader: ArticleReader }> = {
  graduates: { label: "For graduates", reader: "candidates" },
  professionals: { label: "For professionals", reader: "candidates" },
  employers: { label: "For employers", reader: "employers" },
  recruiters: { label: "For recruiters", reader: "employers" },
};

const WORDS_PER_MINUTE = 220;

export const readMinutes = (article: Article) => {
  const words = [article.title, article.standfirst, ...article.blocks.map((block) => block.text)]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
};

export const getArticle = (slug: string) => ARTICLES.find((article) => article.slug === slug);

export const otherArticles = (slug: string) => ARTICLES.filter((article) => article.slug !== slug);

export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const articleHeadings = (blocks: ArticleBlock[]) =>
  blocks.flatMap((block) => (block.type === "h2" ? [{ id: headingId(block.text), title: block.text }] : []));

export const formatPublished = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(
    new Date(`${iso}T12:00:00+01:00`),
  );
