import { Building2 } from "lucide-react";
import { initialsOf, type Counterpart } from "@/lib/messaging";
import { cn } from "@/lib/utils";

interface Props {
  counterpart: Counterpart;
  className?: string;
}

export const ThreadAvatar = function ({ counterpart, className }: Props) {
  if (counterpart.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary url, not a static asset
      <img src={counterpart.photoUrl} alt="" className={cn("size-11 shrink-0 rounded-full object-cover", className)} />
    );
  }

  if (counterpart.kind === "company") {
    return (
      <span className={cn("bg-brand-50 text-primary grid size-11 shrink-0 place-items-center rounded-xl", className)}>
        <Building2 className="size-5" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "bg-primary grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white",
        className,
      )}
    >
      {initialsOf(counterpart.name)}
    </span>
  );
};
