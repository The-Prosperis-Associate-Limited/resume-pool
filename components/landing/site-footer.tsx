import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/shared/logo";

const COLUMNS = [
  {
    title: "Companies",
    links: [
      { href: "/pool", label: "Browse talent" },
      { href: "/#pricing", label: "Pricing" },
      { href: "/auth/signup?role=client", label: "Create a company account" },
    ],
  },
  {
    title: "Candidates",
    links: [
      { href: "/auth/signup?role=candidate", label: "List your CV" },
      { href: "/#how", label: "How review works" },
      { href: "/articles", label: "Articles" },
      { href: "/auth/signin", label: "Sign in" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/privacy#rights", label: "Your data rights" },
    ],
  },
];

const currentYear = async () => {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
};

export const SiteFooter = async function () {
  const year = await currentYear();

  return (
    <footer className="text-muted-foreground pt-16 pb-10 text-sm">
      <div className="mx-auto max-w-300 px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo href="/" />
            <p className="mt-3.5 max-w-75 text-[13px]">
              Reviewed CVs, anonymised until unlocked. A Prosperis Associates product. Lagos, Nigeria.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-subtle mb-3.5 text-xs font-bold tracking-[0.09em] uppercase">{column.title}</h2>
              {column.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-ink-2 hover:text-primary block py-1 text-sm transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-3 border-t pt-5.5 text-[12.5px]">
          <span>&copy; {year} Prosperis Associates</span>
          <span>Made in Lagos</span>
        </div>
      </div>
    </footer>
  );
};
