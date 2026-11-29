import Link from "next/link";
import type { PublicPool } from "@/types/public";

const FALLBACK = [
  "Accountants",
  "Software engineers",
  "Sales",
  "HR and admin",
  "Customer support",
  "Logistics",
  "Nurses",
  "Marketing",
];
const MIN_ROLES = 3;

export const RolesStrip = function ({ pool }: { pool: PublicPool | null }) {
  const live = pool && pool.popular_roles.length >= MIN_ROLES;
  const roles = live ? pool.popular_roles.map((role) => role.label) : FALLBACK;

  return (
    <div className="border-y bg-[#fcfcfd] py-5">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 px-4 sm:px-6">
        <span className="text-muted-foreground text-sm font-bold">
          {live ? "Popular in the pool" : "Search by role"}
        </span>
        <div className="flex flex-wrap gap-2">
          {roles.map((role) => (
            <Link
              key={role}
              href={`/pool?q=${encodeURIComponent(role)}`}
              className="text-ink-2 hover:border-primary hover:text-primary rounded-full border bg-white px-3 py-1 text-[13px] font-semibold transition-colors"
            >
              {role}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
