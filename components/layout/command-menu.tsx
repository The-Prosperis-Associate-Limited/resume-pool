"use client";

import { CornerDownLeft, Loader2, Search, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { fadeIn } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  hint?: string;
  keywords?: string;
}

export interface CommandGroup {
  heading: string;
  items: CommandItem[];
}

export type CommandSource = (query: string) => { groups: CommandGroup[]; isFetching?: boolean };

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder: string;
  jumpTo: CommandItem[];
  useCommands?: CommandSource;
}

const matches = (item: CommandItem, query: string) =>
  `${item.label} ${item.keywords ?? ""}`.toLowerCase().includes(query.trim().toLowerCase());

const Results = function ({
  query,
  jumpTo,
  useCommands,
  onSelect,
}: {
  query: string;
  jumpTo: CommandItem[];
  useCommands: CommandSource;
  onSelect: (item: CommandItem) => void;
}) {
  const extra = useCommands(query);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => {
    const jump = { heading: "Jump to", items: jumpTo.filter((item) => matches(item, query)) };
    return [jump, ...extra.groups].filter((group) => group.items.length);
  }, [extra.groups, jumpTo, query]);
  const flat = groups.flatMap((group) => group.items);
  const current = Math.min(active, Math.max(flat.length - 1, 0));

  // Focus stays in the search input above the list, so the keys are read at the window while the menu is open.
  useEffect(() => {
    const move = (step: number) => {
      if (!flat.length) return;
      const next = (current + step + flat.length) % flat.length;
      setActive(next);
      list.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Enter" && flat[current]) {
        event.preventDefault();
        onSelect(flat[current]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, flat, onSelect]);

  let index = -1;

  return (
    <div>
      {extra.isFetching && (
        <Loader2 className="text-subtle absolute -top-9.5 right-17 size-4 animate-spin" aria-label="Searching" />
      )}
      <div ref={list} role="listbox" className="max-h-[min(420px,60dvh)] overflow-y-auto p-2">
        {groups.map((group) => (
          <div key={group.heading} className="pb-1">
            <p className="text-subtle px-2.5 pt-2 pb-1 text-[11px] font-bold tracking-[0.09em] uppercase">
              {group.heading}
            </p>
            {group.items.map((item) => {
              index += 1;
              const mine = index;
              const on = mine === current;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  data-index={mine}
                  onMouseMove={() => setActive(mine)}
                  onClick={() => onSelect(item)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2.25 text-left text-[13.5px] font-semibold transition-colors",
                    on ? "bg-brand-50 text-brand-700" : "text-ink-2",
                  )}
                >
                  <Icon className={cn("size-4 shrink-0", on ? "text-primary" : "text-subtle")} />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="text-muted-foreground truncate text-xs font-medium">{item.hint}</span>}
                </button>
              );
            })}
          </div>
        ))}
        {!groups.length && !extra.isFetching && (
          <p className="text-muted-foreground px-3 py-8 text-center text-sm">Nothing matches &ldquo;{query}&rdquo;.</p>
        )}
      </div>
    </div>
  );
};

const NO_COMMANDS: CommandSource = () => ({ groups: [] });

export const CommandMenu = function ({ isOpen, onOpenChange, placeholder, jumpTo, useCommands = NO_COMMANDS }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const close = (open: boolean) => {
    onOpenChange(open);
    if (!open) setQuery("");
  };

  const select = (item: CommandItem) => {
    close(false);
    router.push(item.href);
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] w-[min(620px,calc(100vw-2rem))] max-w-none translate-y-0 gap-0 overflow-hidden rounded-[18px] p-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">Search and jump</DialogTitle>
        <DialogDescription className="sr-only">
          Type to filter, use the arrow keys to move and Enter to open.
        </DialogDescription>
        <div className="border-line-2 flex h-14 items-center gap-2.5 border-b px-4.5">
          <Search className="text-muted-foreground size-4.5 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="placeholder:text-subtle min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
          <kbd className="text-muted-foreground rounded-md border bg-white px-1.5 py-1 text-[11px] font-semibold shadow-[0_1px_0_var(--border)]">
            Esc
          </kbd>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={query ? "q" : "empty"}
            variants={fadeIn}
            initial="hidden"
            animate="show"
            className="relative"
          >
            <Results query={query} jumpTo={jumpTo} useCommands={useCommands} onSelect={select} />
          </motion.div>
        </AnimatePresence>
        <div className="border-line-2 text-muted-foreground bg-page/60 flex items-center justify-between border-t px-4.5 py-2.5 text-xs">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border bg-white px-1 font-semibold">↑</kbd>
            <kbd className="rounded border bg-white px-1 font-semibold">↓</kbd> to move
            <CornerDownLeft className="ml-1.5 size-3.5" /> to open
          </span>
          <span className="font-semibold">CVplace</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};
