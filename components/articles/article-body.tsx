import { Lightbulb } from "lucide-react";
import { headingId } from "@/lib/articles";
import { cn } from "@/lib/utils";
import type { ArticleBlock } from "@/types/article";

type Prose = Exclude<ArticleBlock, { type: "h2" }>;

interface Part {
  heading?: string;
  blocks: Prose[];
}

const split = (blocks: ArticleBlock[]) =>
  blocks.reduce<Part[]>(
    (parts, block) => {
      if (block.type === "h2") return [...parts, { heading: block.text, blocks: [] }];
      if (block.type === "takeaway") return [...parts, { blocks: [block] }];
      const last = parts[parts.length - 1];
      return [...parts.slice(0, -1), { ...last, blocks: [...last.blocks, block] }];
    },
    [{ blocks: [] }],
  );

const Inline = function ({ text }: { text: string }) {
  return text.split(/_(.+?)_/g).map((part, index) => (index % 2 ? <em key={index}>{part}</em> : part));
};

const Block = function ({ block, lead }: { block: Prose; lead?: boolean }) {
  if (block.type === "takeaway") {
    return (
      <aside className="quota-card relative mt-6 overflow-hidden rounded-[18px] p-5.5 text-white sm:p-7">
        <div className="relative flex items-start gap-3.5">
          <span className="text-highlight grid size-9 shrink-0 place-items-center rounded-[11px] bg-white/10">
            <Lightbulb className="size-4.5" />
          </span>
          <div>
            <p className="text-brand-300 text-[11.5px] font-bold tracking-widest uppercase">The takeaway</p>
            <p className="mt-1.5 text-[15.5px] leading-relaxed text-white/90 sm:text-[16.5px]">
              <Inline text={block.text} />
            </p>
          </div>
        </div>
      </aside>
    );
  }
  return (
    <p className={cn(lead && "text-foreground text-[17px] leading-relaxed font-medium sm:text-[18.5px]")}>
      <Inline text={block.text} />
    </p>
  );
};

export const ArticleBody = function ({ blocks }: { blocks: ArticleBlock[] }) {
  const parts = split(blocks);
  const numbered = parts.filter((part) => part.heading);

  return (
    <div className="text-ink-2 grid gap-4 text-[15.5px] leading-[1.75] sm:text-[16.5px]">
      {parts.map((part, index) =>
        part.heading ? (
          <section key={index} id={headingId(part.heading)} className="mt-5 grid scroll-mt-24 gap-4">
            <h2 className="text-foreground text-[20px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[22px]">
              <span className="text-primary">{numbered.indexOf(part) + 1}.</span> {part.heading}
            </h2>
            {part.blocks.map((block, at) => (
              <Block key={at} block={block} />
            ))}
          </section>
        ) : (
          part.blocks.map((block, at) => <Block key={`${index}-${at}`} block={block} lead={index === 0 && at === 0} />)
        ),
      )}
    </div>
  );
};
