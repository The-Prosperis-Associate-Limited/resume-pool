import type { CvTemplate } from "@/types/candidate";
import { cn } from "@/lib/utils";

interface Props {
  template: CvTemplate;
  className?: string;
}

type Block = "lines" | "chips";

const BODY: Record<CvTemplate, Block[]> = {
  PROFESSIONAL: ["lines", "lines", "lines", "chips"],
  SKILLS_FIRST: ["chips", "lines", "lines"],
  GRADUATE: ["lines", "chips", "lines"],
};

const LABEL: Record<CvTemplate, string[]> = {
  PROFESSIONAL: ["Experience", "Education", "Certifications", "Skills"],
  SKILLS_FIRST: ["Skills", "Experience", "Education"],
  GRADUATE: ["Education", "Skills", "Experience"],
};

export const CvTemplateArt = function ({ template, className }: Props) {
  const band = template === "SKILLS_FIRST";
  const tops = BODY[template].reduce<number[]>(
    (all, block, index) => [
      ...all,
      index ? all[index - 1] + (BODY[template][index - 1] === "chips" ? 17 : 18) : band ? 30 : 26,
    ],
    [],
  );

  return (
    <svg
      viewBox="0 0 72 96"
      fill="none"
      role="img"
      aria-label={`Sections: ${LABEL[template].join(", ")}`}
      className={cn("h-24 w-18", className)}
    >
      <rect x=".5" y=".5" width="71" height="95" rx="5.5" fill="white" stroke="var(--line-strong)" />
      {band ? (
        <>
          <path d="M.5 6A5.5 5.5 0 0 1 6 .5h60A5.5 5.5 0 0 1 71.5 6v17H.5z" fill="var(--brand-900)" />
          <rect x="7" y="7" width="30" height="4" rx="2" fill="white" />
          <rect x="7" y="14" width="22" height="2.5" rx="1.25" fill="var(--brand-200)" />
        </>
      ) : (
        <>
          <rect x="7" y="7" width="30" height="4" rx="2" fill="var(--foreground)" />
          <rect x="7" y="14" width="22" height="2.5" rx="1.25" fill="var(--primary)" />
          <rect x="7" y="19" width="40" height="1.6" rx=".8" fill="var(--line-strong)" />
        </>
      )}
      {BODY[template].map((block, index) => {
        const top = tops[index];
        return (
          <g key={index}>
            <rect x="7" y={top} width="18" height="2" rx="1" fill="var(--primary)" />
            <rect x="7" y={top + 3.5} width="58" height=".6" fill="var(--line-strong)" />
            {block === "lines" ? (
              <>
                <rect x="7" y={top + 6.5} width="52" height="1.8" rx=".9" fill="var(--faint)" />
                <rect x="7" y={top + 10} width="44" height="1.8" rx=".9" fill="var(--faint)" />
              </>
            ) : (
              [0, 1, 2].map((chip) => (
                <rect
                  key={chip}
                  x={7 + chip * 16}
                  y={top + 6.5}
                  width="14"
                  height="4.5"
                  rx="2.25"
                  fill="var(--brand-100)"
                />
              ))
            )}
          </g>
        );
      })}
    </svg>
  );
};
