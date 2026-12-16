"use client";

import { ChevronRight, Menu } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import { HeaderActions } from "@/components/layout/header-actions";
import { AppSheet } from "@/components/shared/app-sheet";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#why", label: "Why CVplace" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "Questions" },
  { href: "/articles", label: "Articles" },
];

interface Props {
  sections?: boolean;
  cta?: "browse" | "hire";
  wide?: boolean;
  current?: string;
}

export const LandingHeader = function ({ sections = true, cta = "browse", wide, current: currentHref }: Props) {
  const [stuck, setStuck] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const current = (href: string) => href === currentHref;

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        stuck
          ? "border-border bg-white/82 backdrop-blur-xl backdrop-saturate-150"
          : "border-transparent bg-transparent",
      )}
    >
      <div
        className={cn("mx-auto flex h-16 items-center gap-7 px-4 sm:h-17.5 sm:px-6", wide ? "max-w-340" : "max-w-300")}
      >
        <Logo href="/" />
        {sections && (
          <LayoutGroup id="site-nav">
            <nav
              aria-label="Sections"
              className="hidden items-center gap-1 lg:flex"
              onMouseLeave={() => setHovered(null)}
            >
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => setHovered(link.href)}
                  aria-current={current(link.href) ? "page" : undefined}
                  className={cn(
                    "hover:text-foreground relative rounded-[9px] px-3 py-2 text-[13.5px] font-semibold transition-colors",
                    current(link.href) ? "text-primary" : "text-ink-2",
                  )}
                >
                  {hovered === link.href && (
                    <motion.span
                      layoutId="hover"
                      transition={SPRING}
                      className="bg-line-2 absolute inset-0 rounded-[9px]"
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </a>
              ))}
            </nav>
          </LayoutGroup>
        )}
        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <HeaderActions cta={cta} />
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="ml-auto sm:hidden"
        >
          <Menu />
        </Button>
      </div>

      <AppSheet isOpen={menuOpen} onOpenChange={setMenuOpen} title="Menu" side="top" hideHeader>
        <div className="px-5 pt-4 pb-6">
          <Logo href="/" />
          {sections && (
            <nav aria-label="Sections" className="mt-3">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={current(link.href) ? "page" : undefined}
                  className={cn(
                    "border-line-2 flex items-center justify-between border-b px-1 py-3.5 font-semibold",
                    current(link.href) && "text-primary",
                  )}
                >
                  {link.label} <ChevronRight className="text-subtle size-4" />
                </a>
              ))}
            </nav>
          )}
          <div className="mt-5 flex gap-2.5">
            <HeaderActions cta={cta} stacked onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      </AppSheet>
    </header>
  );
};
