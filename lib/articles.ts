import type { ArticleArtKey, ArticleAudience, ArticleBlock, ArticleCover, ArticleReader } from "@/types/article";

export const ARTICLE_SERIES = "Thought Leadership Series";

export const ARTICLE_AUTHOR = "Prosperis Associates";

export const AUDIENCE: Record<
  ArticleAudience,
  { label: string; short: string; reader: ArticleReader; art: ArticleArtKey }
> = {
  GRADUATES: { label: "For graduates", short: "Graduates", reader: "candidates", art: "graduates" },
  PROFESSIONALS: { label: "For professionals", short: "Professionals", reader: "candidates", art: "professionals" },
  EMPLOYERS: { label: "For employers", short: "Employers", reader: "employers", art: "employers" },
  RECRUITERS: { label: "For recruiters", short: "Recruiters", reader: "employers", art: "recruiters" },
};

export const AUDIENCES = Object.keys(AUDIENCE) as ArticleAudience[];

export const ART_LABEL: Record<ArticleArtKey, string> = {
  graduates: "Graduation",
  professionals: "Career growth",
  employers: "Finding talent",
  recruiters: "Conversation",
  cv: "The CV",
  interview: "Interview",
  salary: "Salary and pay",
  learning: "Learning",
  networking: "Networking",
  teamwork: "Teamwork",
  hiring: "Hired",
  decision: "Decisions",
};

export const ART_KEYS = Object.keys(ART_LABEL) as ArticleArtKey[];

export const coverArt = (cover: Pick<ArticleCover, "audience" | "cover_art">) =>
  cover.cover_art ?? AUDIENCE[cover.audience].art;

export const BLOCK_LABEL: Record<ArticleBlock["type"], string> = {
  p: "Paragraph",
  h2: "Numbered point",
  takeaway: "Takeaway",
};

export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const articleHeadings = (blocks: ArticleBlock[]) =>
  blocks.flatMap((block) => (block.type === "h2" ? [{ id: headingId(block.text), title: block.text }] : []));

export const formatPublished = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(
    new Date(iso),
  );

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

const NUMBERED = /^\s*\d{1,2}[.)]\s+(.+)$/;
const TAKEAWAY = /^\s*(?:the\s+)?takeaway\s*:\s*(.+)$/i;

export const textToBlocks = (text: string): ArticleBlock[] =>
  text
    .split(/\r?\n\s*\r?\n|\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const takeaway = line.match(TAKEAWAY);
      if (takeaway) return { type: "takeaway", text: takeaway[1].trim().replace(/^./, (first) => first.toUpperCase()) };
      const numbered = line.match(NUMBERED);
      if (numbered && numbered[1].length <= 200) return { type: "h2", text: numbered[1].trim() };
      return { type: "p", text: line };
    });
