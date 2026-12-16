"use client";

import { useState } from "react";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppTabs } from "@/components/shared/app-tabs";
import { Switch } from "@/components/ui/switch";
import { BLOCK_LABEL, textToBlocks } from "@/lib/articles";
import type { ArticleBlock } from "@/types/article";
import { TEXTAREA } from "../ops/list-controls";

export interface ImportResult {
  blocks: ArticleBlock[];
  title?: string;
  standfirst?: string;
  mode: "replace" | "append";
}

const BLOCK_TAGS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "LI", "BLOCKQUOTE"]);

const isBold = (element: Element) =>
  ["B", "STRONG"].includes(element.tagName) ||
  /font-weight:\s*(bold|[6-9]00)/i.test(element.getAttribute("style") ?? "");

const isItalic = (element: Element) =>
  ["I", "EM"].includes(element.tagName) || /font-style:\s*italic/i.test(element.getAttribute("style") ?? "");

const inline = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").replace(/\s+/g, " ");
  if (!(node instanceof Element)) return "";
  const inner = Array.from(node.childNodes).map(inline).join("");
  if (!inner.trim()) return inner;
  if (node.tagName === "A") {
    const href = node.getAttribute("href") ?? "";
    return /^https?:\/\//i.test(href) ? `[${inner.trim()}](${href})` : inner;
  }
  if (isBold(node)) return `**${inner.trim()}**`;
  if (isItalic(node)) return `_${inner.trim()}_`;
  return inner;
};

const tidy = (text: string) =>
  text
    .replace(/\*\*\s*\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

const unwrapBold = (text: string) => (/^\*\*[^*]+\*\*$/.test(text) ? text.slice(2, -2) : text);

const htmlToLines = (html: string) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const lines: string[] = [];
  const walk = (element: Element) => {
    for (const child of Array.from(element.children)) {
      if (BLOCK_TAGS.has(child.tagName)) {
        const line = tidy(inline(child));
        if (line) lines.push(/^H[1-6]$/.test(child.tagName) ? `**${unwrapBold(line)}**` : line);
      } else walk(child);
    }
  };
  walk(doc.body);
  return lines;
};

const toBlocks = (lines: string[]) =>
  lines.flatMap((line) => {
    const plain = unwrapBold(line).replace(/^\*\*(.+?)\*\*\s*/, "$1 ");
    const [block] = textToBlocks(plain);
    if (!block) return [];
    if (block.type === "p" && /^\*\*[^*]+\*\*$/.test(line) && plain.length <= 200)
      return [{ type: "h2" as const, text: plain.trim() }];
    return [block.type === "p" ? { type: "p" as const, text: line } : block];
  });

const parse = (lines: string[], takeHeader: boolean) => {
  const clean = (line?: string) =>
    line
      ? unwrapBold(line)
          .replace(/\*\*|_/g, "")
          .trim()
      : undefined;
  if (!takeHeader) return { blocks: toBlocks(lines) };
  return { title: clean(lines[0]), standfirst: clean(lines[1]), blocks: toBlocks(lines.slice(2)) };
};

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (result: ImportResult) => void;
  hasContent: boolean;
}

export const ImportDialog = function ({ isOpen, onOpenChange, onImport, hasContent }: Props) {
  const [lines, setLines] = useState<string[]>([]);
  const [raw, setRaw] = useState("");
  const [takeHeader, setTakeHeader] = useState(true);
  const [mode, setMode] = useState<ImportResult["mode"]>("replace");
  const result = parse(lines, takeHeader);
  const counts = result.blocks.reduce<Record<string, number>>(
    (all, block) => ({ ...all, [block.type]: (all[block.type] ?? 0) + 1 }),
    {},
  );

  const reset = (open: boolean) => {
    if (!open) {
      setLines([]);
      setRaw("");
    }
    onOpenChange(open);
  };

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={reset}
      title="Paste an article"
      description="Paste from Word, Google Docs or plain text. Bold, italic and links come across; lines like “1. Heading” become numbered points and “The takeaway: …” the takeaway."
      primaryAction={{
        label: mode === "replace" ? "Replace the article" : "Add to the end",
        disabled: !result.blocks.length,
        onClick: () => {
          onImport({ ...result, mode });
          reset(false);
        },
      }}
    >
      <div className="grid gap-4">
        <textarea
          value={raw}
          rows={8}
          placeholder="Paste the article here"
          aria-label="Article text"
          className={TEXTAREA}
          onPaste={(event) => {
            const html = event.clipboardData.getData("text/html");
            if (!html) return;
            event.preventDefault();
            const parsed = htmlToLines(html);
            setLines(parsed);
            setRaw(parsed.join("\n\n"));
          }}
          onChange={(event) => {
            setRaw(event.target.value);
            setLines(
              event.target.value
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean),
            );
          }}
        />
        <label className="flex items-center justify-between gap-3 text-[13px]">
          <span>
            <b className="block">First two lines are the title and subtitle</b>
            <span className="text-muted-foreground">Turn off if you pasted the body only</span>
          </span>
          <Switch checked={takeHeader} onCheckedChange={setTakeHeader} />
        </label>
        {hasContent && (
          <AppTabs<ImportResult["mode"]>
            value={mode}
            onValueChange={setMode}
            tabs={[
              { value: "replace", label: "Replace what's there" },
              { value: "append", label: "Add to the end" },
            ]}
          />
        )}
        {lines.length > 0 && (
          <div className="bg-page rounded-[12px] border p-3.5 text-[12.5px]">
            {takeHeader && result.title && (
              <p className="truncate">
                <b>Title:</b> {result.title}
              </p>
            )}
            {takeHeader && result.standfirst && (
              <p className="truncate">
                <b>Subtitle:</b> {result.standfirst}
              </p>
            )}
            <p className="text-muted-foreground mt-1">
              {(["p", "h2", "takeaway"] as const)
                .filter((type) => counts[type])
                .map((type) => `${counts[type]} ${BLOCK_LABEL[type].toLowerCase()}${counts[type] === 1 ? "" : "s"}`)
                .join(" · ") || "Nothing to import yet"}
            </p>
          </div>
        )}
      </div>
    </AppDialog>
  );
};
