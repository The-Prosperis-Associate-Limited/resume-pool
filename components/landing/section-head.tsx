export const SectionHead = function ({ kicker, title, lead }: { kicker: string; title: string; lead?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-[640px] text-center sm:mb-12">
      <p className="text-primary text-[13px] font-bold tracking-[0.08em] uppercase">{kicker}</p>
      <h2 className="mt-2.5 mb-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-[40px] sm:leading-[1.1]">
        {title}
      </h2>
      {lead && <p className="text-muted-foreground text-[17px]">{lead}</p>}
    </div>
  );
};
