"use client";

import { ClipboardPaste, Eye, EyeOff, ExternalLink, Newspaper, PenLine, Save, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArticleBody } from "@/components/articles/article-body";
import { ArticleCover } from "@/components/articles/article-cover";
import { ArticleHero } from "@/components/articles/article-hero";
import { Swap } from "@/components/motion/motion-primitives";
import { AppInput } from "@/components/shared/app-input";
import { AppTabs } from "@/components/shared/app-tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, formatRelative } from "@/lib/admin-ops";
import { AUDIENCE, slugify } from "@/lib/articles";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminArticle, ArticleDraft } from "@/types/article";
import type { APIResponse } from "@/types/response";
import { BackLink, COLUMN, DETAIL_GRID, FactRows, Section, TEXTAREA } from "../ops/list-controls";
import { ARTICLE_STATUS, AudiencePicker } from "./article-parts";
import { BlockEditor, newBlock, type EditorBlock } from "./block-editor";
import { CoverPicker } from "./cover-picker";
import { ImportDialog, type ImportResult } from "./import-dialog";

type View = "write" | "preview";
type Confirm = "publish" | "unpublish" | "delete" | null;

interface EditorState extends Omit<ArticleDraft, "body"> {
  body: EditorBlock[];
}

const toState = (article: AdminArticle): EditorState => ({
  title: article.title,
  standfirst: article.standfirst,
  audience: article.audience,
  author_name: article.author_name,
  slug: article.slug,
  cover_art: article.cover_art,
  body: article.body.map((block) => newBlock(block.type, block.text)),
});

const toDraft = (state: EditorState): ArticleDraft => ({
  ...state,
  title: state.title.trim(),
  standfirst: state.standfirst.trim(),
  author_name: state.author_name.trim(),
  slug: state.slug.trim(),
  body: state.body.filter((block) => block.text.trim()).map(({ type, text }) => ({ type, text: text.trim() })),
});

const same = (a: ArticleDraft, b: ArticleDraft) => JSON.stringify(a) === JSON.stringify(b);

const readMinutes = (draft: ArticleDraft) =>
  Math.max(
    1,
    Math.round(
      [draft.title, draft.standfirst, ...draft.body.map((block) => block.text)].join(" ").split(/\s+/).filter(Boolean)
        .length / 220,
    ),
  );

const Preview = function ({ draft, article }: { draft: ArticleDraft; article: AdminArticle }) {
  return (
    <div className="bg-page overflow-hidden rounded-[22px] border">
      <div className="hero-bg relative overflow-hidden border-b">
        <div className="relative z-10 px-5 py-8 sm:px-8">
          <ArticleHero
            title={draft.title || "Untitled article"}
            standfirst={draft.standfirst}
            audience={draft.audience}
            author={draft.author_name}
            published={article.published_at}
            minutes={readMinutes(draft)}
            cover={{ audience: draft.audience, cover_art: draft.cover_art, cover_image_url: article.cover_image_url }}
          />
        </div>
      </div>
      <div className="p-3 sm:p-5">
        <div className="rounded-[18px] border bg-white p-5 sm:p-8">
          {draft.body.length ? (
            <ArticleBody blocks={draft.body} />
          ) : (
            <p className="text-muted-foreground text-sm">The article is empty. Write something on the Write tab.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const Form = function ({ article, allowed }: { article: AdminArticle; allowed: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<EditorState>(() => toState(article));
  const [view, setView] = useState<View>("write");
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [importing, setImporting] = useState(false);
  const draft = toDraft(state);
  const dirty = !same(draft, toDraft(toState(article)));
  const published = article.status === "PUBLISHED";
  const slugLocked = !!article.published_at;

  const save = useSubmitData<ArticleDraft, APIResponse<AdminArticle>>({
    url: API_ENDPOINTS.admin.article(article.id),
    method: "put",
    onSuccessMessage: published ? "Changes are live" : "Draft saved",
  });
  const publish = useSubmitData<void>({
    url: API_ENDPOINTS.admin.publishArticle(article.id),
    onSuccessMessage: "Published: it's on /articles now",
    onSuccess: () => setConfirm(null),
  });
  const unpublish = useSubmitData<void>({
    url: API_ENDPOINTS.admin.unpublishArticle(article.id),
    onSuccessMessage: "Taken off the site. It's a draft again.",
    onSuccess: () => setConfirm(null),
  });
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.admin.article(article.id),
    method: "delete",
    onSuccessMessage: "Article deleted",
    skipRefetch: true,
    onSuccess: () => router.replace("/admin/articles"),
  });

  const patch = (next: Partial<EditorState>) => setState((current) => ({ ...current, ...next }));
  const saveNow = () => allowed && dirty && !save.isPending && save.mutate(draft);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveNow();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const applyImport = ({ blocks, title, standfirst, mode }: ImportResult) => {
    const imported = blocks.map((block) => newBlock(block.type, block.text));
    patch({
      ...(title && { title }),
      ...(standfirst && { standfirst }),
      body: mode === "append" ? [...state.body, ...imported] : imported,
    });
  };

  const publishNow = async () => {
    if (dirty) await save.mutateAsync(draft);
    publish.mutate();
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <BackLink href="/admin/articles" label="Articles" />
          <h1 className="mt-1 line-clamp-2 text-[24px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[28px]">
            {draft.title || "Untitled article"}
          </h1>
          <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-2 text-[12.5px]">
            <StatusBadge kind="custom" style={ARTICLE_STATUS[article.status]} />
            <span>
              Edited {formatRelative(article.updated_at)}
              {article.updated_by ? ` by ${article.updated_by}` : ""}
            </span>
            {dirty && <span className="text-warn font-semibold">· Unsaved changes</span>}
          </div>
        </div>
        <AppTabs<View>
          value={view}
          onValueChange={setView}
          tabs={[
            {
              value: "write",
              label: (
                <>
                  <PenLine className="size-3.5" /> Write
                </>
              ),
            },
            {
              value: "preview",
              label: (
                <>
                  <Eye className="size-3.5" /> Preview
                </>
              ),
            },
          ]}
        />
      </div>

      <div className={DETAIL_GRID}>
        <Swap swapKey={view} className={COLUMN}>
          {view === "preview" ? (
            <Preview draft={draft} article={article} />
          ) : (
            <>
              <Section
                title="Details"
                description="The title and subtitle show on the card, the page and link previews"
              >
                <AppInput
                  label="Title"
                  value={state.title}
                  maxLength={160}
                  disabled={!allowed}
                  onChange={(event) => patch({ title: event.target.value })}
                />
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold">Subtitle</span>
                  <textarea
                    value={state.standfirst}
                    maxLength={300}
                    rows={2}
                    disabled={!allowed}
                    placeholder="One line on what the reader gets, e.g. A practical guide for graduates entering the Nigerian job market"
                    onChange={(event) => patch({ standfirst: event.target.value })}
                    className={cn(TEXTAREA, "[field-sizing:content] resize-none")}
                  />
                </label>
                <div className="grid gap-2">
                  <span className="text-sm font-semibold">Who is it for?</span>
                  <AudiencePicker
                    value={state.audience}
                    disabled={!allowed}
                    onChange={(audience) => patch({ audience })}
                  />
                </div>
              </Section>

              <Section
                title="Article"
                description={
                  <>
                    Paragraphs, numbered points and a takeaway. Select words and use <b>B</b>, <i>I</i> or the link
                    button; Ctrl+Enter adds a paragraph.
                  </>
                }
                action={
                  allowed && (
                    <Button variant="outline" size="sm" onClick={() => setImporting(true)}>
                      <ClipboardPaste /> Paste from Word
                    </Button>
                  )
                }
              >
                {state.body.length ? (
                  <BlockEditor blocks={state.body} disabled={!allowed} onChange={(body) => patch({ body })} />
                ) : (
                  <EmptyState
                    icon={Newspaper}
                    title="Nothing written yet"
                    description="Start with a paragraph, or paste the whole article from Word."
                    action={
                      allowed && (
                        <div className="flex flex-wrap justify-center gap-2">
                          <Button onClick={() => patch({ body: [newBlock()] })}>
                            <PenLine /> Start writing
                          </Button>
                          <Button variant="outline" onClick={() => setImporting(true)}>
                            <ClipboardPaste /> Paste from Word
                          </Button>
                        </div>
                      )
                    }
                  />
                )}
              </Section>
            </>
          )}
        </Swap>

        <div className={cn(COLUMN, "lg:sticky lg:top-24")}>
          <Section
            title={published ? "On the site" : "Draft"}
            description={published ? "Readers can see it now" : "Only admins can see it"}
          >
            {allowed ? (
              <div className="grid gap-2">
                <Button
                  variant={published ? "default" : "outline"}
                  disabled={!dirty}
                  isLoading={save.isPending}
                  onClick={saveNow}
                >
                  <Save /> {published ? "Update the live article" : "Save draft"}
                </Button>
                {published ? (
                  <Button variant="outline" onClick={() => setConfirm("unpublish")}>
                    <EyeOff /> Take off the site
                  </Button>
                ) : (
                  <Button onClick={() => setConfirm("publish")}>
                    <Send /> {dirty ? "Save and publish" : "Publish"}
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground text-[13px]">
                Your admin role can read articles but not change them.
              </p>
            )}
            {published && (
              <Button asChild variant="ghost" size="sm" className="w-fit">
                <a href={`/articles/${article.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink /> View on the site
                </a>
              </Button>
            )}
            <FactRows
              rows={[
                ["Published", article.published_at ? formatRelative(article.published_at) : "Not yet"],
                ["Created by", article.created_by ?? "Imported"],
                ["Reading time", `${readMinutes(draft)} min`],
              ]}
            />
          </Section>

          <Section title="Cover" description="On the card, the article and link previews">
            <CoverPicker
              articleId={article.id}
              audience={state.audience}
              art={state.cover_art}
              imageUrl={article.cover_image_url}
              disabled={!allowed}
              onArtChange={(cover_art) => patch({ cover_art })}
            />
          </Section>

          <Section title="Web address and author">
            <AppInput
              label="Web address"
              value={state.slug}
              disabled={!allowed || slugLocked}
              hint={
                slugLocked ? "Fixed once published, so links keep working." : `cvplace…/articles/${state.slug || "…"}`
              }
              onChange={(event) => patch({ slug: event.target.value.toLowerCase().replace(/\s+/g, "-") })}
              onBlur={() => patch({ slug: slugify(state.slug) || article.slug })}
            />
            <AppInput
              label="Author"
              value={state.author_name}
              maxLength={80}
              disabled={!allowed}
              onChange={(event) => patch({ author_name: event.target.value })}
            />
          </Section>

          {allowed && (
            <Section title="Danger zone" className="border-destructive/25">
              <p className="text-muted-foreground text-[13px]">
                Deleting removes the article and its cover image for good. To hide it for now, take it off the site
                instead.
              </p>
              <Button variant="destructive" className="w-fit" onClick={() => setConfirm("delete")}>
                <Trash2 /> Delete article
              </Button>
            </Section>
          )}
        </div>
      </div>

      <ImportDialog
        isOpen={importing}
        onOpenChange={setImporting}
        hasContent={state.body.length > 0}
        onImport={applyImport}
      />

      <ConfirmDialog
        isOpen={confirm === "publish"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Publish this article?"
        description={`It goes on /articles for everyone${dirty ? ", with your unsaved changes" : ""}. Its web address is then fixed.`}
        confirmLabel="Publish"
        icon={Send}
        isLoading={save.isPending || publish.isPending}
        onConfirm={publishNow}
      >
        <div className="overflow-hidden rounded-[14px] border bg-white">
          <ArticleCover
            cover={{ audience: draft.audience, cover_art: draft.cover_art, cover_image_url: article.cover_image_url }}
            sizes="400px"
            className="h-28 border-b"
          />
          <div className="p-3.5">
            <p className="text-brand-700 text-[11px] font-bold">{AUDIENCE[draft.audience].label}</p>
            <p className="mt-0.5 text-[14px] leading-snug font-extrabold">{draft.title}</p>
            <p className="text-muted-foreground mt-1 line-clamp-2 text-[12.5px]">{draft.standfirst}</p>
          </div>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={confirm === "unpublish"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Take this article off the site?"
        description="It disappears from /articles and its link stops working. It stays here as a draft, ready to publish again."
        confirmLabel="Take it down"
        confirmVariant="destructive"
        icon={EyeOff}
        tone="warning"
        isLoading={unpublish.isPending}
        onConfirm={() => unpublish.mutate()}
      />

      <ConfirmDialog
        isOpen={confirm === "delete"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Delete this article for good?"
        description={
          published
            ? "It comes off the site now and can't be brought back, and links to it stop working."
            : "The draft and its cover image are removed and can't be brought back."
        }
        confirmLabel="Delete article"
        confirmVariant="destructive"
        icon={Trash2}
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
};

export const ArticleEditor = function ({ id }: { id: string }) {
  const { user } = useSession();
  const { data, error } = useGetData<APIResponse<AdminArticle>>({
    url: API_ENDPOINTS.admin.article(id),
    staleTime: 0,
    silentErrors: true,
  });

  if (error) {
    return (
      <div className="grid gap-5">
        <BackLink href="/admin/articles" label="Articles" />
        <EmptyState icon={Newspaper} title="Article not found" description="It may have been deleted." />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-5">
        <Skeleton className="h-16 w-2/3 rounded-[14px]" />
        <div className={DETAIL_GRID}>
          <Skeleton className="h-[480px] rounded-[18px]" />
          <Skeleton className="h-80 rounded-[18px]" />
        </div>
      </div>
    );
  }

  return <Form key={data.data.id} article={data.data} allowed={canWrite(user, "content")} />;
};
