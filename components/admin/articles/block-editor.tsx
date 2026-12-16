"use client";

import {
  ArrowDown,
  ArrowUp,
  Bold,
  Italic,
  Lightbulb,
  Link2,
  ListOrdered,
  Pilcrow,
  Plus,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BLOCK_LABEL } from "@/lib/articles";
import { fadeUp, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { ArticleBlockType } from "@/types/article";

export interface EditorBlock {
  id: string;
  type: ArticleBlockType;
  text: string;
}

const MAX = { p: 4000, h2: 200, takeaway: 4000 } as const;

const TYPE_ICON: Record<ArticleBlockType, LucideIcon> = { p: Pilcrow, h2: ListOrdered, takeaway: Lightbulb };

const PLACEHOLDER: Record<ArticleBlockType, string> = {
  p: "Write a paragraph…",
  h2: "The point's heading, e.g. Start building experience before your first full-time job",
  takeaway: "The one thing readers should remember",
};

export const newBlock = (type: ArticleBlockType = "p", text = ""): EditorBlock => ({
  id: Math.random().toString(36).slice(2, 10),
  type,
  text,
});

const IconButton = function ({
  label,
  icon: Icon,
  onClick,
  disabled,
  active,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
          className={cn(
            "focus-visible:ring-ring/50 grid size-7 place-items-center rounded-[8px] transition-colors outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-35",
            active ? "bg-brand-50 text-brand-700" : "text-muted-foreground hover:bg-line-2 hover:text-foreground",
          )}
        >
          <Icon className="size-3.75" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};

interface Props {
  blocks: EditorBlock[];
  onChange: (blocks: EditorBlock[]) => void;
  disabled?: boolean;
}

export const BlockEditor = function ({ blocks, onChange, disabled }: Props) {
  const fields = useRef(new Map<string, HTMLTextAreaElement>());

  const update = (id: string, patch: Partial<EditorBlock>) =>
    onChange(blocks.map((block) => (block.id === id ? { ...block, ...patch } : block)));

  const insertAfter = (index: number, type: ArticleBlockType = "p") => {
    const block = newBlock(type);
    onChange([...blocks.slice(0, index + 1), block, ...blocks.slice(index + 1)]);
    requestAnimationFrame(() => fields.current.get(block.id)?.focus());
  };

  const move = (index: number, by: -1 | 1) => {
    const next = [...blocks];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };

  const wrap = (block: EditorBlock, kind: "bold" | "italic" | "link") => {
    const field = fields.current.get(block.id);
    if (!field) return;
    const { value } = field;
    const picked = value.slice(field.selectionStart, field.selectionEnd);
    const start = field.selectionStart + (picked.length - picked.trimStart().length);
    const end = Math.max(start, field.selectionEnd - (picked.length - picked.trimEnd().length));
    const chosen = value.slice(start, end);
    const [before, after, fallback] =
      kind === "bold"
        ? ["**", "**", "bold text"]
        : kind === "italic"
          ? ["_", "_", "italic text"]
          : ["[", "](https://)", "link text"];
    const inner = chosen || fallback;
    const text = `${value.slice(0, start)}${before}${inner}${after}${value.slice(end)}`;
    update(block.id, { text });
    requestAnimationFrame(() => {
      field.focus();
      if (kind === "link") {
        const urlStart = start + before.length + inner.length + 2;
        field.setSelectionRange(urlStart, urlStart + "https://".length);
      } else field.setSelectionRange(start + before.length, start + before.length + inner.length);
    });
  };

  const points = blocks.map((_, index) => blocks.slice(0, index + 1).filter((block) => block.type === "h2").length);

  return (
    <div className="grid gap-2.5">
      <AnimatePresence initial={false}>
        {blocks.map((block, index) => {
          const point = points[index];
          const TypeIcon = TYPE_ICON[block.type];
          const over = block.text.length > MAX[block.type];
          return (
            <motion.div
              key={block.id}
              layout
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit="exit"
              transition={SPRING}
              className="group/block"
            >
              <div
                className={cn(
                  "focus-within:border-primary focus-within:ring-primary/15 rounded-[14px] border bg-white shadow-xs transition-[border-color,box-shadow] focus-within:ring-3",
                  block.type === "takeaway" && "border-brand-300 bg-brand-50/40",
                  over && "border-destructive",
                )}
              >
                <div className="flex flex-wrap items-center gap-1 border-b px-2 py-1.5">
                  <span className="text-muted-foreground mr-1 inline-flex items-center gap-1.5 pl-1 text-[11.5px] font-bold tracking-wide uppercase">
                    <TypeIcon className="text-primary size-3.5" />
                    {block.type === "h2" ? `Point ${point}` : BLOCK_LABEL[block.type]}
                  </span>
                  <span className="bg-border mx-1 h-4 w-px" />
                  {(["p", "h2", "takeaway"] as const).map((type) => (
                    <IconButton
                      key={type}
                      label={`Make this a ${BLOCK_LABEL[type].toLowerCase()}`}
                      icon={TYPE_ICON[type]}
                      active={block.type === type}
                      disabled={disabled}
                      onClick={() => update(block.id, { type })}
                    />
                  ))}
                  <span className="bg-border mx-1 h-4 w-px" />
                  <IconButton label="Bold" icon={Bold} disabled={disabled} onClick={() => wrap(block, "bold")} />
                  <IconButton label="Italic" icon={Italic} disabled={disabled} onClick={() => wrap(block, "italic")} />
                  <IconButton label="Link" icon={Link2} disabled={disabled} onClick={() => wrap(block, "link")} />
                  <span className="ml-auto flex items-center gap-0.5">
                    <IconButton
                      label="Move up"
                      icon={ArrowUp}
                      disabled={disabled || index === 0}
                      onClick={() => move(index, -1)}
                    />
                    <IconButton
                      label="Move down"
                      icon={ArrowDown}
                      disabled={disabled || index === blocks.length - 1}
                      onClick={() => move(index, 1)}
                    />
                    <IconButton
                      label="Remove this block"
                      icon={Trash2}
                      disabled={disabled}
                      onClick={() => onChange(blocks.filter((other) => other.id !== block.id))}
                    />
                  </span>
                </div>
                <textarea
                  ref={(element) => {
                    if (element) fields.current.set(block.id, element);
                    else fields.current.delete(block.id);
                  }}
                  value={block.text}
                  disabled={disabled}
                  aria-label={block.type === "h2" ? `Point ${point} heading` : BLOCK_LABEL[block.type]}
                  placeholder={PLACEHOLDER[block.type]}
                  onChange={(event) => update(block.id, { text: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                      event.preventDefault();
                      insertAfter(index);
                    }
                  }}
                  className={cn(
                    "placeholder:text-subtle block [field-sizing:content] min-h-12 w-full resize-none bg-transparent px-3.5 py-3 leading-relaxed outline-none",
                    block.type === "h2" ? "text-[16px] font-extrabold tracking-[-0.02em]" : "text-[14.5px]",
                  )}
                />
                {over && (
                  <p className="text-destructive px-3.5 pb-2.5 text-xs font-semibold">
                    {block.text.length.toLocaleString()} of {MAX[block.type].toLocaleString()} characters: split it up.
                  </p>
                )}
              </div>
              {!disabled && (
                <div className="flex h-2.5 items-center justify-center opacity-0 transition-opacity group-hover/block:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => insertAfter(index)}
                    className="text-muted-foreground hover:text-primary focus-visible:ring-ring/50 relative z-10 inline-flex items-center gap-1 rounded-full border bg-white px-2 py-0.5 text-[11px] font-semibold shadow-xs outline-none focus-visible:ring-[3px]"
                  >
                    <Plus className="size-3" /> Add below
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>

      {!disabled && (
        <div className="mt-1 flex flex-wrap gap-2">
          {(["p", "h2", "takeaway"] as const).map((type) => {
            const Icon = TYPE_ICON[type];
            return (
              <Button
                key={type}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => insertAfter(blocks.length - 1, type)}
              >
                <Icon /> {BLOCK_LABEL[type]}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
};
