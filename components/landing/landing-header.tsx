import { HeaderActions } from "@/components/layout/header-actions";
import { Logo } from "@/components/shared/logo";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#why", label: "Why CVplace" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/pool", label: "Browse talent" },
];

export const LandingHeader = function () {
  return (
    <header className="sticky top-0 z-30 border-b bg-white/85 backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:h-[72px] sm:px-6">
        <Logo href="/" />
        <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-ink-2 hover:bg-muted rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <HeaderActions />
        </div>
      </div>
    </header>
  );
};
