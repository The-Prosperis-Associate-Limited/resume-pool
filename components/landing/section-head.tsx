import { Reveal } from "@/components/motion/motion-primitives";

export const SectionHead = function ({ kicker, title, lead }: { kicker: string; title: string; lead?: string }) {
  return (
    <Reveal inView className="mx-auto mb-10 max-w-160 text-center sm:mb-12">
      <p className="text-primary text-xs font-bold tracking-widest uppercase">{kicker}</p>
      <h2 className="mt-2.5 text-[28px] leading-[1.1] font-extrabold tracking-[-0.04em] sm:text-[42px]">{title}</h2>
      {lead && <p className="text-muted-foreground mt-3 text-[15.5px] sm:text-base">{lead}</p>}
    </Reveal>
  );
};
