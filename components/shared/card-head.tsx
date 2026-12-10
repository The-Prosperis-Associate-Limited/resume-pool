import { cn } from "@/lib/utils";

interface Props {
  title: React.ReactNode;
  sub?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}

export const CardHead = function ({ title, sub, aside, className }: Props) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-[15px] font-bold [&_svg]:size-4">{title}</h3>
        {sub && <p className="text-muted-foreground mt-0.5 text-[12.5px]">{sub}</p>}
      </div>
      {aside}
    </div>
  );
};
