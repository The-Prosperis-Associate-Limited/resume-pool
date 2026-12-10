"use client";

import { motion } from "motion/react";
import { Search } from "lucide-react";
import { Heatmap } from "@/components/charts/heatmap";
import { Card } from "@/components/ui/card";
import { formatCount } from "@/lib/dashboard";
import { GROW } from "@/lib/motion";
import type { CandidateDashboard } from "@/types/dashboard";

const CardHead = function ({ title, sub, aside }: { title: string; sub: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-4.5">
      <div className="min-w-0">
        <h3 className="text-[15px] font-bold">{title}</h3>
        <p className="text-muted-foreground mt-0.5 text-[12.5px]">{sub}</p>
      </div>
      {aside}
    </div>
  );
};

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

export const FunnelCard = function ({ funnel }: { funnel: CandidateDashboard["funnel"] }) {
  const steps = [
    { label: "Appeared in search", value: funnel.appeared, color: "var(--chart-1)" },
    { label: "Opened your preview", value: funnel.previewed, color: "var(--chart-3)" },
    { label: "Shortlisted you", value: funnel.shortlisted, color: "var(--chart-4)" },
    { label: "Unlocked your CV", value: funnel.unlocked, color: "var(--chart-2)" },
  ];
  const top = Math.max(1, funnel.appeared);
  const yourRate = funnel.previewed ? funnel.shortlisted / funnel.previewed : null;

  return (
    <Card className="gap-0 py-0">
      <CardHead title="Search to unlock" sub={`Last ${funnel.days} days`} />
      <div className="grid gap-3 px-5 pt-4 pb-4.5">
        {steps.map((step, index) => (
          <div key={step.label}>
            <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
              <span className="text-ink-2 font-semibold">{step.label}</span>
              <span className="tabular-nums">
                <b>{formatCount(step.value)}</b>
                {index > 0 && steps[index - 1].value >= step.value && steps[index - 1].value > 0 && (
                  <span className="text-subtle ml-1.5 text-[11.5px]">
                    {percent(step.value, steps[index - 1].value)}%
                  </span>
                )}
              </span>
            </div>
            <div className="bg-line-2 mt-1.5 h-2 overflow-hidden rounded-full">
              <motion.div
                className="h-full origin-left rounded-full"
                style={{ background: step.color, width: `${Math.max(step.value ? 2 : 0, (step.value / top) * 100)}%` }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...GROW, delay: index * 0.08 }}
              />
            </div>
          </div>
        ))}
        {yourRate !== null && funnel.pool_shortlist_rate !== null && (
          <p className="text-muted-foreground bg-page mt-1 rounded-[10px] px-3 py-2 text-xs">
            {Math.round(yourRate * 100)}% of employers who opened your preview shortlisted you. Across the pool
            it&apos;s {Math.round(funnel.pool_shortlist_rate * 100)}%.
          </p>
        )}
      </div>
    </Card>
  );
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FIRST_HOUR = 8;
const HOURS = Array.from({ length: 12 }, (_, index) => FIRST_HOUR + index);
const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export const HeatmapCard = function ({ heatmap }: { heatmap: CandidateDashboard["heatmap"] }) {
  // The server counts weekdays from Sunday; the grid starts on Monday.
  const values = DAYS.map((_, index) => HOURS.map((hour) => heatmap.views[(index + 1) % 7]?.[hour] ?? 0));
  const total = heatmap.views.flat().reduce((sum, value) => sum + value, 0);
  const shown = values.flat().reduce((sum, value) => sum + value, 0);
  let best: { day: string; hour: number; value: number } | null = null;
  values.forEach((row, ri) =>
    row.forEach((value, ci) => {
      if (value > (best?.value ?? 0)) best = { day: DAYS[ri], hour: HOURS[ci], value };
    }),
  );
  const peak = best as { day: string; hour: number; value: number } | null;

  return (
    <Card className="gap-0 py-0">
      <CardHead
        title="When employers look"
        sub={
          total
            ? peak
              ? `Busiest: ${peak.day} around ${hourLabel(peak.hour)}. Update your profile just before.`
              : "Most views land outside working hours."
            : "Preview views by day and hour, Lagos time"
        }
      />
      <div className="px-5 pt-4 pb-4.5">
        <Heatmap
          rows={DAYS}
          columns={HOURS.map(hourLabel)}
          values={values}
          ariaLabel={`Preview views by weekday and hour over the last ${heatmap.days} days`}
          format={(row, column, value) => `${row} ${column}: ${formatCount(value)} view${value === 1 ? "" : "s"}`}
        />
        <p className="text-subtle mt-3 text-[11.5px]">
          {total
            ? `${formatCount(shown)} of ${formatCount(total)} views in the last ${heatmap.days} days fell between 08:00 and 20:00.`
            : `No preview views in the last ${heatmap.days} days yet.`}
        </p>
      </div>
    </Card>
  );
};

export const SearchTermsCard = function ({ searchTerms }: { searchTerms: CandidateDashboard["search_terms"] }) {
  const top = Math.max(1, ...searchTerms.terms.map((term) => term.appearances));

  return (
    <Card className="gap-0 py-0">
      <CardHead title="Searches you appeared in" sub={`Last ${searchTerms.days} days`} />
      <div className="px-5 pt-3 pb-4.5">
        {searchTerms.terms.length ? (
          <ul className="grid gap-2.5">
            {searchTerms.terms.map((term, index) => (
              <li key={term.term} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                <span className="truncate text-[13px] font-semibold">&ldquo;{term.term}&rdquo;</span>
                <b className="text-[12.5px] tabular-nums">{formatCount(term.appearances)}</b>
                <span className="bg-line-2 col-span-2 h-1.5 overflow-hidden rounded-full">
                  <motion.span
                    className="bg-primary block h-full origin-left rounded-full"
                    style={{ width: `${(term.appearances / top) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ ...GROW, delay: index * 0.06 }}
                  />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-muted-foreground flex items-center gap-3 py-3 text-[13px]">
            <span className="bg-brand-50 text-primary grid size-9 shrink-0 place-items-center rounded-[10px]">
              <Search className="size-4" />
            </span>
            When employers search by keyword and you show up, the words they used appear here.
          </div>
        )}
      </div>
    </Card>
  );
};
