export type ArticleAudience = "graduates" | "professionals" | "employers" | "recruiters";

export type ArticleReader = "candidates" | "employers";

export type ArticleBlock =
  { type: "p"; text: string } | { type: "h2"; text: string } | { type: "takeaway"; text: string };

export interface Article {
  slug: string;
  title: string;
  standfirst: string;
  audience: ArticleAudience;
  published: string;
  blocks: ArticleBlock[];
}
