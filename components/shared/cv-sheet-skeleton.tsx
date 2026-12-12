import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label?: string;
  className?: string;
}

const Bar = ({ className }: { className?: string }) => (
  <span className={cn("bg-line-2 block h-1.5 rounded-full", className)} />
);

const Block = ({ lines }: { lines: string[] }) => (
  <span className="flex flex-col gap-1.5">
    <Bar className="bg-brand-100 mb-0.5 h-2 w-1/3" />
    {lines.map((width, index) => (
      <Bar key={index} className={width} />
    ))}
  </span>
);

export const CvSheetSkeleton = function ({ label = "Drawing your CV", className }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("shimmer flex aspect-[1/1.414] flex-col gap-4 bg-white p-[9%]", className)}
    >
      <span className="flex items-center gap-2.5">
        <span className="bg-brand-100 aspect-square w-[16%] shrink-0 rounded-full" />
        <span className="flex flex-1 flex-col gap-1.5">
          <Bar className="bg-border h-2.5 w-3/4" />
          <Bar className="w-1/2" />
        </span>
      </span>
      <Block lines={["w-full", "w-11/12", "w-4/5"]} />
      <Block lines={["w-full", "w-5/6", "w-2/3"]} />
      <span className="text-muted-foreground mt-auto flex items-center justify-center gap-1.5 text-[11px] font-semibold">
        <Loader2 className="text-primary size-3.5 animate-spin" />
        {label}
      </span>
    </div>
  );
};
