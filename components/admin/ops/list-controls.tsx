"use client";

import { ArrowLeft } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CardHead } from "@/components/shared/card-head";
import { Button } from "@/components/ui/button";
import { fadeUp, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

export { COLUMN, DETAIL_GRID, DetailHero } from "@/components/shared/detail-hero";
export { PageHeader } from "@/components/shared/page-header";
export { SearchBox } from "@/components/shared/search-box";

export const BackLink = function ({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="ghost" size="sm" className="text-muted-foreground -ml-2 w-fit">
      <Link href={href}>
        <ArrowLeft /> {label}
      </Link>
    </Button>
  );
};

export const useDebouncedSearch = function (onSettle: () => void) {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const settle = useRef(onSettle);

  useEffect(() => {
    settle.current = onSettle;
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim());
      settle.current();
    }, 300);
    return () => clearTimeout(timer);
  }, [typed]);

  return { typed, setTyped, search };
};

export const FilterChips = function <T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();

  return (
    <LayoutGroup id={id}>
      <div className="-mx-1 flex scrollbar-none gap-1.5 overflow-x-auto px-1 pb-1" role="group">
        {options.map((option) => {
          const on = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(option.value)}
              className={cn(
                "relative h-8 shrink-0 rounded-full border px-3 text-xs font-semibold transition-colors",
                on ? "text-brand-700 border-transparent" : "hover:border-faint/50 bg-white",
              )}
            >
              {on && (
                <motion.span
                  layoutId="filter-chip"
                  transition={SPRING}
                  className="bg-brand-50 border-brand-200 absolute inset-0 rounded-full border"
                />
              )}
              <span className="relative">
                {option.label}
                {option.count ? <span className="ml-1.5 tabular-nums opacity-70">{option.count}</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
};

export const FactRows = function ({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="-mx-4 grid grid-cols-[110px_minmax(0,1fr)] text-[13px] sm:-mx-5 sm:grid-cols-[140px_minmax(0,1fr)]">
      {rows.map(([label, value]) => (
        <div key={label} className="border-line-2 contents [&>*]:border-t [&>*]:px-4 [&>*]:py-2.5 sm:[&>*]:px-5">
          <dt className="text-muted-foreground font-semibold">{label}</dt>
          <dd className="min-w-0 font-semibold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export const Section = function ({
  title,
  description,
  action,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className={cn(
        "bg-card grid grid-cols-[minmax(0,1fr)] content-start gap-3.5 rounded-[18px] border p-4 shadow-xs sm:p-5",
        className,
      )}
    >
      <CardHead title={title} sub={description} aside={action} />
      {children}
    </motion.section>
  );
};

export const ListCard = function ({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("bg-card overflow-hidden rounded-[18px] border shadow-xs", className)}>{children}</div>;
};

export const LIST_ROW = "hover:bg-page flex items-center gap-3 px-4 py-3 transition-colors sm:px-5";

export const TEXTAREA =
  "placeholder:text-subtle focus:border-primary focus:ring-primary/15 w-full rounded-[11px] border bg-white px-3 py-2.5 text-sm shadow-xs transition-[border-color,box-shadow] outline-none focus:ring-3";
