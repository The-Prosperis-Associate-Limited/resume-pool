import Link from "next/link";
import type { PublicPool } from "@/types/public";

const FALLBACK = [
  "Accountants",
  "Software engineers",
  "Sales",
  "HR",
  "Admin",
  "HR admin",
  "Customer support",
  "Logistics",
  "Nurses",
  "Marketing",
];
const MIN_ROLES = 3;

export const RolesStrip = function ({ pool }: { pool: PublicPool | null }) {
  const live = pool && pool.popular_roles.length >= MIN_ROLES;
  const roles = live
    ? pool.popular_roles.map((role) => ({ label: role.label, count: role.count }))
    : FALLBACK.map((label) => ({ label, count: null }));

  return (
    <div className="border-line-2 bg-page/60 overflow-hidden border-y py-4.5">
      <p className="text-subtle mb-3.5 text-center text-xs font-bold tracking-[0.08em] uppercase">
        {live ? "Live in the pool right now" : "Search by role"}
      </p>
      <div className="group/strip flex w-max gap-2.5 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div className="animate-marquee flex w-max gap-2.5 group-hover/strip:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-2.5" aria-hidden={copy === 1 || undefined}>
              {roles.map((role) => (
                <Link
                  key={role.label}
                  href={`/pool?q=${encodeURIComponent(role.label)}`}
                  tabIndex={copy === 1 ? -1 : undefined}
                  className="text-ink-2 hover:border-brand-200 hover:text-brand-700 inline-flex h-9 items-center gap-2 rounded-full border bg-white px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors"
                >
                  {role.label}
                  {role.count !== null && <b className="text-primary text-xs tabular-nums">{role.count}</b>}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
