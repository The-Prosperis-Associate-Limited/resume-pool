"use client";

import { Check, Plus, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useId, useState } from "react";

import { FIELD_CLASS } from "@/components/form/field-shell";
import { Stagger, StaggerItem, Swap } from "@/components/motion/motion-primitives";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CandidateProfileStatus } from "@/types/auth";
import type { CvAssistApply, CvAssistSuggestions, CvTemplate } from "@/types/candidate";

interface Choice {
  use: boolean;
  text: string;
}

const IN_POOL: CandidateProfileStatus[] = ["LIVE", "PAUSED", "HIRED"];

interface SuggestionProps {
  label: string;
  current: string | null;
  choice: Choice;
  maxLength: number;
  onChange: (choice: Choice) => void;
}

const Suggestion = function ({ label, current, choice, maxLength, onChange }: SuggestionProps) {
  const id = useId();

  return (
    <div className="rounded-[14px] border bg-white p-3.5 shadow-xs sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <b className="min-w-0 text-sm break-words">{label}</b>
        <label
          htmlFor={id}
          className="text-ink-2 flex shrink-0 cursor-pointer items-center gap-2 text-[12.5px] font-semibold"
        >
          {choice.use ? "Use suggestion" : "Keep mine"}
          <Switch id={id} checked={choice.use} onCheckedChange={(use) => onChange({ ...choice, use })} />
        </label>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div>
          <p className="text-muted-foreground mb-1 text-[11.5px] font-bold tracking-wide uppercase">Yours</p>
          <p className={cn("text-ink-2 text-[13.5px] whitespace-pre-line", choice.use && "text-muted-foreground")}>
            {current || <span className="text-subtle italic">Nothing written yet</span>}
          </p>
        </div>
        <div>
          <p className="text-primary mb-1 flex items-center gap-1 text-[11.5px] font-bold tracking-wide uppercase">
            <Sparkles className="size-3" /> Suggested
          </p>
          <textarea
            aria-label={`Suggested ${label.toLowerCase()}`}
            value={choice.text}
            maxLength={maxLength}
            disabled={!choice.use}
            onChange={(event) => onChange({ ...choice, text: event.target.value })}
            className={cn(FIELD_CLASS, "field-sizing-content min-h-20 resize-none py-2 text-[13.5px] leading-relaxed")}
          />
        </div>
      </div>
    </div>
  );
};

interface Props {
  status: CandidateProfileStatus;
  onTemplate: (recommendation: { template: CvTemplate; reason: string }) => void;
}

export const CvAssistPanel = function ({ status, onTemplate }: Props) {
  const [result, setResult] = useState<CvAssistSuggestions | null>(null);
  const [summary, setSummary] = useState<Choice | null>(null);
  const [roles, setRoles] = useState<Record<string, Choice>>({});
  const [skills, setSkills] = useState<string[]>([]);
  const [applied, setApplied] = useState(false);

  const suggest = useSubmitData<void, { data: CvAssistSuggestions }>({
    url: API_ENDPOINTS.candidate.cvAssist,
    silent: true,
    skipRefetch: true,
    onSuccess: ({ data }) => {
      setResult(data);
      setSummary(data.summary && { use: true, text: data.summary.suggested });
      setRoles(Object.fromEntries(data.experiences.map((entry) => [entry.id, { use: true, text: entry.suggested }])));
      setSkills(data.skills_to_add);
      setApplied(false);
      onTemplate({ template: data.template.recommended, reason: data.template.reason });
    },
  });

  const apply = useSubmitData<CvAssistApply>({
    url: API_ENDPOINTS.candidate.cvAssist,
    method: "put",
    onSuccessMessage: "Added to your profile",
    onSuccess: () => setApplied(true),
  });

  const chosen: CvAssistApply = {
    ...(summary?.use && summary.text.trim() && { summary: summary.text.trim() }),
    achievements: Object.entries(roles)
      .filter(([, choice]) => choice.use && choice.text.trim())
      .map(([id, choice]) => ({ id, achievements: choice.text.trim() })),
    add_skills: skills,
  };
  const count = (chosen.summary ? 1 : 0) + chosen.achievements.length + chosen.add_skills.length;
  const empty = result && !result.summary && !result.experiences.length && !result.skills_to_add.length;
  const state = applied ? "applied" : result ? "result" : "idle";

  const again = (
    <Button type="button" variant="ghost" isLoading={suggest.isPending} onClick={() => suggest.mutate()}>
      <Sparkles /> Try again
    </Button>
  );

  return (
    <div className="border-brand-600/15 bg-brand-50 rounded-[18px] border p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="text-primary grid size-10 shrink-0 place-items-center rounded-[12px] bg-white shadow-xs">
          <Sparkles className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold">Polish it with AI</p>
          <p className="text-ink-2 mt-0.5 text-sm">
            Our writing assistant tidies your summary, turns your duties into clear points and spots skills you left
            out. It only rewrites what you wrote, and you choose what to keep.
          </p>
        </div>
      </div>

      <Swap swapKey={state} className="mt-4">
        {state === "idle" && (
          <Button
            type="button"
            variant="soft"
            className="bg-white"
            isLoading={suggest.isPending}
            onClick={() => suggest.mutate()}
          >
            <Sparkles /> Suggest improvements
          </Button>
        )}

        {state === "applied" && (
          <>
            <Notice tone="success" title="Added to your profile">
              Build your CV below to see the changes on the page.
            </Notice>
            <div className="mt-3">{again}</div>
          </>
        )}

        {state === "result" &&
          (empty ? (
            <>
              <Notice tone="brand">Your profile already reads well. There is nothing we would change.</Notice>
              <div className="mt-3">{again}</div>
            </>
          ) : (
            <>
              <Stagger className="grid gap-3">
                {result?.summary && summary && (
                  <StaggerItem>
                    <Suggestion
                      label="Summary"
                      current={result.summary.current}
                      choice={summary}
                      maxLength={1200}
                      onChange={setSummary}
                    />
                  </StaggerItem>
                )}
                {result?.experiences.map((entry) => (
                  <StaggerItem key={entry.id}>
                    <Suggestion
                      label={entry.title}
                      current={entry.current}
                      choice={roles[entry.id]}
                      maxLength={1500}
                      onChange={(choice) => setRoles((all) => ({ ...all, [entry.id]: choice }))}
                    />
                  </StaggerItem>
                ))}
                {!!result?.skills_to_add.length && (
                  <StaggerItem className="rounded-[14px] border bg-white p-3.5 shadow-xs sm:p-4">
                    <b className="text-sm">Skills you could add</b>
                    <p className="text-muted-foreground text-[12.5px]">
                      Taken from what you wrote. Tap to leave one out.
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {result.skills_to_add.map((skill) => {
                        const on = skills.includes(skill);
                        return (
                          <motion.button
                            key={skill}
                            type="button"
                            aria-pressed={on}
                            whileTap={{ scale: 0.95 }}
                            transition={SPRING}
                            onClick={() =>
                              setSkills((all) => (on ? all.filter((item) => item !== skill) : [...all, skill]))
                            }
                            className={cn(
                              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors",
                              on ? "border-primary bg-brand-50 text-brand-700" : "text-muted-foreground bg-white",
                            )}
                          >
                            {on ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                            {skill}
                          </motion.button>
                        );
                      })}
                    </div>
                  </StaggerItem>
                )}
              </Stagger>

              <Notice tone="warning" show={IN_POOL.includes(status)} className="mt-3">
                Your profile is in the pool, so a changed summary or experience goes back to a reviewer before it shows
                again.
              </Notice>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  disabled={!count}
                  isLoading={apply.isPending}
                  onClick={() => apply.mutate(chosen)}
                >
                  <Check /> {count ? `Add ${count} change${count === 1 ? "" : "s"} to my profile` : "Nothing chosen"}
                </Button>
                {again}
                <p className="text-muted-foreground w-full text-xs">Check every line is true before you add it.</p>
              </div>
            </>
          ))}
      </Swap>
    </div>
  );
};
