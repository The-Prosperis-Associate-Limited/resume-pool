"use client";

import { ChevronRight, Clock, FilePen, Info, Newspaper, Plus, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArticleCover } from "@/components/articles/article-cover";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppInput } from "@/components/shared/app-input";
import { AppTabs } from "@/components/shared/app-tabs";
import { CardHead } from "@/components/shared/card-head";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, formatRelative } from "@/lib/admin-ops";
import { AUDIENCE, AUDIENCES, formatPublished } from "@/lib/articles";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminArticle, AdminArticleItem, ArticleAudience, ArticleStatus, ArticleSummary } from "@/types/article";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import {
  COLUMN,
  DETAIL_GRID,
  FilterChips,
  ListCard,
  PageHeader,
  SearchBox,
  useDebouncedSearch,
} from "../ops/list-controls";
import { ARTICLE_STATUS, AudiencePicker } from "./article-parts";

type Status = "ALL" | ArticleStatus;

const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_7rem_minmax(0,1.1fr)_1rem] md:items-center md:gap-4";

const ArticleRow = function ({ article }: { article: AdminArticleItem }) {
  return (
    <Link
      href={`/admin/articles/${article.id}`}
      className={cn("hover:bg-page block px-4 py-3.5 transition-colors sm:px-5", ROW_GRID)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <ArticleCover cover={article} sizes="88px" className="h-12 w-22 shrink-0 rounded-[10px] border" />
        <div className="min-w-0">
          <p className="line-clamp-2 text-[13.5px] leading-snug font-bold">{article.title}</p>
          <p className="text-muted-foreground truncate font-mono text-[11.5px]">/articles/{article.slug}</p>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2 md:mt-0 md:block">
        <span className="text-ink-2 text-[13px] font-semibold">{AUDIENCE[article.audience].short}</span>
        <StatusBadge kind="custom" style={ARTICLE_STATUS[article.status]} className="w-fit md:hidden" />
      </div>
      <StatusBadge kind="custom" style={ARTICLE_STATUS[article.status]} className="hidden w-fit md:inline-flex" />
      <div className="text-muted-foreground mt-1.5 text-xs md:mt-0">
        <p>
          {article.status === "PUBLISHED" && article.published_at
            ? `Published ${formatPublished(article.published_at)}`
            : `Edited ${formatRelative(article.updated_at)}`}
        </p>
        {article.updated_by && <p className="truncate">by {article.updated_by}</p>}
      </div>
      <ChevronRight className="text-subtle hidden size-4 md:block" />
    </Link>
  );
};

const CreateDialog = function ({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState<ArticleAudience | null>(null);
  const create = useSubmitData<{ title: string; audience: ArticleAudience }, APIResponse<AdminArticle>>({
    url: API_ENDPOINTS.admin.articles,
    onSuccessMessage: "Draft created",
    onSuccess: (response) => router.push(`/admin/articles/${response.data.id}`),
  });
  const ready = title.trim().length >= 3 && !!audience;

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="New article"
      description="Start a draft. Nothing shows on the site until you publish it."
      primaryAction={{
        label: "Create draft",
        disabled: !ready,
        isLoading: create.isPending,
        onClick: () => audience && create.mutate({ title: title.trim(), audience }),
      }}
    >
      <div className="grid gap-4">
        <AppInput
          label="Title"
          value={title}
          maxLength={160}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Your Degree Is a Starting Point, Not Your Employability Strategy"
          autoFocus
        />
        <div className="grid gap-2">
          <p className="text-sm font-semibold">Who is it for?</p>
          <AudiencePicker value={audience} onChange={setAudience} />
        </div>
      </div>
    </AppDialog>
  );
};

const AudienceCard = function ({ summary }: { summary: ArticleSummary }) {
  const top = Math.max(1, ...Object.values(summary.by_audience));
  return (
    <Card className="gap-0 p-5">
      <CardHead title="Published, by audience" sub="What readers find on /articles" />
      <ul className="mt-4 grid gap-3">
        {AUDIENCES.map((audience) => (
          <li key={audience}>
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold">{AUDIENCE[audience].short}</span>
              <b className="tabular-nums">{summary.by_audience[audience]}</b>
            </div>
            <div className="bg-line-2 mt-1.5 h-1.5 overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full transition-[width] duration-500"
                style={{ width: `${(summary.by_audience[audience] / top) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

const HowCard = function () {
  const lines = [
    "Drafts stay here. Publishing puts the article on /articles straight away; the public pages refresh within a few minutes.",
    "The cover is our illustration for the audience unless you pick another or upload an image.",
    "Once published, the web address is fixed so links to it keep working.",
    "Taking an article off the site keeps it here as a draft; deleting removes it for good.",
  ];
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title={
          <>
            <Info className="text-primary" /> How articles work
          </>
        }
      />
      <ul className="text-ink-2 mt-3 grid gap-2.5 text-[13px] leading-relaxed">
        {lines.map((line) => (
          <li key={line} className="flex gap-2">
            <span className="bg-brand-300 mt-2 size-1.5 shrink-0 rounded-full" /> {line}
          </li>
        ))}
      </ul>
    </Card>
  );
};

const Stats = function ({ summary }: { summary: ArticleSummary }) {
  const { counts, latest } = summary;
  return (
    <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Published" icon={Newspaper} value={counts.PUBLISHED} footer={`${counts.total} in all`} />
      <StatCard label="Drafts" icon={FilePen} tone="amber" value={counts.DRAFT} footer="Not on the site" />
      <StatCard
        label={`Published, ${summary.recent_days} days`}
        icon={Send}
        tone="info"
        value={summary.published_recent}
        footer="New on the site"
      />
      <StatCard
        label="Latest"
        icon={Clock}
        tone="violet"
        display={
          <span className="text-[20px] tracking-[-0.01em]">
            {latest ? formatRelative(latest.published_at) : "Nothing yet"}
          </span>
        }
        footer={<span className="line-clamp-1">{latest?.title ?? "Publish the first article"}</span>}
      />
    </Stagger>
  );
};

export const ArticlesList = function () {
  const { user } = useSession();
  const allowed = canWrite(user, "content");
  const [status, setStatus] = useState<Status>("ALL");
  const [audience, setAudience] = useState<"ALL" | ArticleAudience>("ALL");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const { typed, setTyped, search } = useDebouncedSearch(() => setPage(1));

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (status !== "ALL") params.set("status", status);
  if (audience !== "ALL") params.set("audience", audience);
  if (search) params.set("q", search);
  const { data } = useGetData<PaginatedResponse<AdminArticleItem>>({
    url: `${API_ENDPOINTS.admin.articles}?${params}`,
    staleTime: 15 * 1000,
  });
  const { data: summaryData } = useGetData<APIResponse<ArticleSummary>>({
    url: API_ENDPOINTS.admin.articlesSummary,
    staleTime: 30 * 1000,
  });
  const summary = summaryData?.data;
  const filtered = status !== "ALL" || audience !== "ALL" || !!search;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Articles"
        description="Write, publish and update the articles on the public site. Readers see them at /articles."
      >
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href="/articles" target="_blank" rel="noreferrer">
              View on site
            </a>
          </Button>
          {allowed && (
            <Button onClick={() => setCreating(true)}>
              <Plus /> New article
            </Button>
          )}
        </div>
      </PageHeader>

      {summary ? (
        <Stats summary={summary} />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-[18px]" />
          ))}
        </div>
      )}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchBox value={typed} onChange={setTyped} placeholder="Title, subtitle or address" />
            <AppTabs<Status>
              className="max-w-full scrollbar-none overflow-x-auto"
              tabs={[
                { value: "ALL", label: "All", count: summary?.counts.total },
                { value: "PUBLISHED", label: "Published", count: summary?.counts.PUBLISHED },
                { value: "DRAFT", label: "Drafts", count: summary?.counts.DRAFT },
              ]}
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
          </div>
          <FilterChips<"ALL" | ArticleAudience>
            options={[
              { value: "ALL", label: "Every audience" },
              ...AUDIENCES.map((value) => ({ value, label: AUDIENCE[value].short })),
            ]}
            value={audience}
            onChange={(value) => {
              setAudience(value);
              setPage(1);
            }}
          />

          {!data ? (
            <Skeleton className="h-72 rounded-[18px]" />
          ) : data.data.length === 0 ? (
            <EmptyState
              icon={Newspaper}
              title={filtered ? "No articles match" : "No articles yet"}
              description={filtered ? "Try another filter or search." : "Start a draft with New article."}
            />
          ) : (
            <>
              <ListCard>
                <div
                  className={cn(
                    "text-muted-foreground bg-page hidden border-b px-5 py-2.5 text-[11px] font-bold tracking-wide uppercase md:grid",
                    ROW_GRID,
                  )}
                >
                  <span>Article</span>
                  <span>Audience</span>
                  <span>Status</span>
                  <span>Updated</span>
                  <span />
                </div>
                <Stagger key={`${status}-${audience}-${search}-${page}`} step={0.03} className="divide-y">
                  {data.data.map((article) => (
                    <StaggerItem key={article.id}>
                      <ArticleRow article={article} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </ListCard>
              <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
            </>
          )}
        </div>

        <div className={COLUMN}>
          {summary ? <AudienceCard summary={summary} /> : <Skeleton className="h-56 rounded-[18px]" />}
          <HowCard />
        </div>
      </div>

      <CreateDialog isOpen={creating} onOpenChange={setCreating} />
    </div>
  );
};
