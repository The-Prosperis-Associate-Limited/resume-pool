import { CompanyTile, InitialsAvatar } from "@/components/shared/initials-avatar";
import type { Counterpart } from "@/lib/messaging";

interface Props {
  counterpart: Counterpart;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const ThreadAvatar = function ({ counterpart, size = "md", className }: Props) {
  if (counterpart.kind === "company") return <CompanyTile name={counterpart.name} size={size} className={className} />;

  return <InitialsAvatar name={counterpart.name} src={counterpart.photoUrl} size={size} round className={className} />;
};
