export type ArticleAudience = "GRADUATES" | "PROFESSIONALS" | "EMPLOYERS" | "RECRUITERS";

export type ArticleReader = "candidates" | "employers";

export type ArticleStatus = "DRAFT" | "PUBLISHED";

export type ArticleArtKey =
  | "graduates"
  | "professionals"
  | "employers"
  | "recruiters"
  | "cv"
  | "interview"
  | "salary"
  | "learning"
  | "networking"
  | "teamwork"
  | "hiring"
  | "decision";

export type ArticleBlockType = "p" | "h2" | "takeaway";

export interface ArticleBlock {
  type: ArticleBlockType;
  text: string;
}

export interface ArticleCover {
  audience: ArticleAudience;
  cover_art: ArticleArtKey | null;
  cover_image_url: string | null;
}

export interface PublicArticle extends ArticleCover {
  slug: string;
  title: string;
  standfirst: string;
  author_name: string;
  published_at: string;
  updated_at: string;
  read_minutes: number;
  body?: ArticleBlock[];
}

export interface AdminArticleItem extends ArticleCover {
  id: string;
  slug: string;
  title: string;
  standfirst: string;
  author_name: string;
  status: ArticleStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
}

export interface AdminArticle extends AdminArticleItem {
  body: ArticleBlock[];
  read_minutes: number;
  created_by: string | null;
}

export interface ArticleSummary {
  counts: Record<ArticleStatus, number> & { total: number };
  by_audience: Record<ArticleAudience, number>;
  recent_days: number;
  published_recent: number;
  latest: { title: string; slug: string; published_at: string } | null;
}

export interface ArticleDraft {
  title: string;
  standfirst: string;
  audience: ArticleAudience;
  author_name: string;
  slug: string;
  cover_art: ArticleArtKey | null;
  body: ArticleBlock[];
}
