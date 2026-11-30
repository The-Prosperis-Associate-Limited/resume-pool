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
      { href: "/auth/signin", label: "Sign in" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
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
    <footer className="text-muted-foreground border-t py-12 text-sm">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo href="/" />
          <p className="mt-4 max-w-[300px]">A Prosperis Recruitment and Talent Solutions product. Lagos, Nigeria.</p>
          <p className="mt-4 text-xs">&copy; {year} Prosperis Recruitment and Talent Solutions</p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-foreground mb-3 font-bold">{column.title}</h2>
            {column.links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-foreground block py-1 transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </footer>
  );
};
