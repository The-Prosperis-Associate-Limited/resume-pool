"use client";

import { Bell, LogOut, Menu, Search, type LucideIcon } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AppSheet } from "@/components/shared/app-sheet";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { useSignOut } from "@/hooks/use-sign-out";
import { fadeUp, SPRING, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/auth";
import { CommandMenu, type CommandItem, type CommandSource } from "./command-menu";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  count?: number;
  countTone?: "default" | "hot" | "new";
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

interface Props {
  sections: NavSection[];
  home: string;
  tone?: "light" | "dark";
  brandSub?: string;
  sidebarExtra?: (onNavigate: (() => void) | undefined, segment: string | null) => React.ReactNode;
  topbarAction?: React.ReactNode;
  notifications: { href: string; count?: number };
  searchPlaceholder: string;
  useCommands?: CommandSource;
  wideSegments?: string[];
  children: React.ReactNode;
}

const ADMIN_ROLES = {
  SUPER_ADMIN: "Super admin",
  REVIEWER: "Reviewer",
  FINANCE: "Finance",
  SUPPORT: "Support",
  READ_ONLY: "Read only",
};

const sectionOf = (href: string, home: string) => (href === home ? null : href.slice(home.length + 1).split("/")[0]);

// The segment is runtime data on dynamic routes, so each reader sits in its own Suspense boundary.
const CurrentSegment = function ({ children }: { children: (segment: string | null) => React.ReactNode }) {
  return children(useSelectedLayoutSegment());
};

const describe = (user: SessionUser) => {
  if (user.admin) return ADMIN_ROLES[user.admin.role];
  if (user.client_account) {
    const company = user.client_account.company?.name;
    const role = user.client_account.role === "OWNER" ? "Owner" : "Team member";
    return company ? `${role} · ${company}` : role;
  }
  return user.email;
};

const UserChip = function ({ tone, onSignOut }: { tone: "light" | "dark"; onSignOut: () => void }) {
  const { user } = useSession();
  const dark = tone === "dark";

  if (!user) return <Skeleton className={cn("h-12 rounded-xl", dark && "bg-white/8")} />;

  const name = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING}
      className={cn("flex items-center gap-2.5 border-t px-2 pt-3", dark ? "border-white/8" : "border-line-2")}
    >
      <InitialsAvatar name={name} src={user.profile_pic} size="sm" round />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-[13px] font-bold", dark && "text-white")}>{name}</p>
        <p className={cn("truncate text-xs", dark ? "text-slate-500" : "text-muted-foreground")}>{describe(user)}</p>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Sign out"
        title="Sign out"
        onClick={onSignOut}
        className={cn(dark && "text-slate-400 hover:bg-white/6 hover:text-white")}
      >
        <LogOut />
      </Button>
    </motion.div>
  );
};

const CountChip = function ({ item, active, dark }: { item: NavItem; active: boolean; dark: boolean }) {
  if (!item.count) return null;

  const style =
    item.countTone === "new"
      ? "bg-brand-100 text-brand-700 rounded-md px-1.5 text-[10px] tracking-[0.03em]"
      : item.countTone === "hot"
        ? "bg-highlight text-amber-950"
        : dark
          ? active
            ? "bg-brand-500 text-brand-900"
            : "bg-white/8 text-slate-300"
          : active
            ? "bg-primary text-white"
            : "bg-line-2 text-ink-2";

  return (
    <motion.span
      key={item.count}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={SPRING}
      className={cn(
        "relative min-w-5.5 rounded-full px-1.75 text-center text-[11px] leading-5 font-bold tabular-nums",
        style,
      )}
    >
      {item.countTone === "new" ? `${item.count} NEW` : item.count}
    </motion.span>
  );
};

const Sidebar = function ({
  sections,
  home,
  tone,
  brandSub,
  onNavigate,
  onSignOut,
  scope,
  sidebarExtra,
}: Pick<Props, "sections" | "home" | "brandSub" | "sidebarExtra"> & {
  tone: "light" | "dark";
  onNavigate?: () => void;
  onSignOut: () => void;
  scope: string;
}) {
  const dark = tone === "dark";

  const nav = (segment: string | null | undefined) => (
    <LayoutGroup id={scope}>
      <motion.nav variants={stagger(0.04, 0.05)} initial="hidden" animate="show" className="grid content-start gap-0.5">
        {sections.map((section, sectionIndex) => (
          <motion.div key={section.label} variants={fadeUp} className="grid gap-0.5">
            <p
              className={cn(
                "px-2.5 pb-1.5 text-[10.5px] font-bold tracking-widest uppercase",
                sectionIndex ? "pt-4" : "pt-0",
                dark ? "text-slate-600" : "text-faint",
              )}
            >
              {section.label}
            </p>
            {section.items.map((item) => {
              const active = sectionOf(item.href, home) === segment;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-9.5 items-center gap-2.75 rounded-[11px] px-2.5 text-[13.5px] transition-colors",
                    active
                      ? dark
                        ? "font-bold text-white"
                        : "text-brand-700 font-bold"
                      : dark
                        ? "font-medium text-slate-400 hover:bg-white/5 hover:text-slate-200"
                        : "text-ink-2 hover:bg-line-2 font-medium",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      transition={SPRING}
                      className={cn(
                        "absolute inset-0 rounded-[11px]",
                        dark
                          ? "from-brand-500/22 to-brand-500/8 bg-linear-to-r shadow-[inset_0_0_0_1px_rgb(94_234_212/0.18)]"
                          : "bg-brand-50 shadow-[inset_0_0_0_1px_var(--brand-100)]",
                      )}
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative size-4.5",
                      active ? (dark ? "text-brand-300" : "text-primary") : dark ? "text-slate-500" : "text-faint",
                    )}
                  />
                  <span className="relative flex-1 truncate">{item.label}</span>
                  <CountChip item={item} active={active} dark={dark} />
                </Link>
              );
            })}
          </motion.div>
        ))}
      </motion.nav>
    </LayoutGroup>
  );

  return (
    <div
      className={cn(
        "flex h-full scrollbar-none flex-col overflow-y-auto px-3.5 pt-4.5 pb-3.5",
        dark ? "bg-ink text-slate-300" : "bg-white",
      )}
    >
      <Logo href={home} tone={tone} sub={brandSub} className="px-2 pb-5" />
      <Suspense fallback={nav(undefined)}>
        <CurrentSegment>{nav}</CurrentSegment>
      </Suspense>
      <div className="mt-auto grid grid-cols-[minmax(0,1fr)] gap-3 pt-5">
        {sidebarExtra && (
          <Suspense fallback={sidebarExtra(onNavigate, null)}>
            <CurrentSegment>{(segment) => sidebarExtra(onNavigate, segment)}</CurrentSegment>
          </Suspense>
        )}
        <UserChip tone={tone} onSignOut={onSignOut} />
      </div>
    </div>
  );
};

export const SurfaceShell = function ({
  sections,
  home,
  tone = "light",
  brandSub,
  sidebarExtra,
  topbarAction,
  notifications,
  searchPlaceholder,
  useCommands,
  wideSegments = [],
  children,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const { signOut, isSigningOut } = useSignOut();

  const jumpTo = useMemo<CommandItem[]>(
    () =>
      sections.flatMap((section) =>
        section.items.map((item) => ({
          id: `nav-${item.href}`,
          label: item.label,
          icon: item.icon,
          href: item.href,
          keywords: section.label,
        })),
      ),
    [sections],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const askSignOut = () => {
    setMenuOpen(false);
    setConfirmSignOut(true);
  };

  return (
    <div className="bg-page min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className={cn("sticky top-0 hidden h-dvh border-r lg:block", tone === "dark" && "border-ink")}>
        <Sidebar
          sections={sections}
          home={home}
          tone={tone}
          brandSub={brandSub}
          onSignOut={askSignOut}
          scope="sidebar"
          sidebarExtra={sidebarExtra}
        />
      </aside>

      <AppSheet isOpen={menuOpen} onOpenChange={setMenuOpen} title="Menu" side="left" width="284px" hideHeader>
        <Sidebar
          sections={sections}
          home={home}
          tone={tone}
          brandSub={brandSub}
          onNavigate={() => setMenuOpen(false)}
          onSignOut={askSignOut}
          scope="drawer"
          sidebarExtra={sidebarExtra}
        />
      </AppSheet>

      <div className="relative min-w-0">
        <div aria-hidden className="surface-glow pointer-events-none absolute inset-x-0 top-0 h-85" />

        <header className="bg-page/80 border-border/80 sticky top-0 z-30 flex h-16 items-center gap-2.5 border-b px-4 backdrop-blur-xl backdrop-saturate-150 sm:gap-3 lg:px-7">
          <Button
            variant="outline"
            size="icon"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="lg:hidden"
          >
            <Menu />
          </Button>
          <button
            type="button"
            onClick={() => setCommandsOpen(true)}
            className="text-faint focus-visible:border-brand-600 focus-visible:ring-brand-600/15 flex h-10 max-w-115 min-w-0 flex-1 items-center gap-2.5 rounded-[11px] border bg-white/80 px-3.5 text-left text-sm transition-[border-color,box-shadow] hover:border-slate-300 focus-visible:ring-4 focus-visible:outline-none"
          >
            <Search className="size-4.5 shrink-0" />
            <span className="truncate">{searchPlaceholder}</span>
            <kbd className="text-muted-foreground ml-auto hidden rounded-md border bg-white px-1.5 py-0.5 text-[11px] font-semibold shadow-[0_1px_0_var(--border)] sm:block">
              Ctrl K
            </kbd>
          </button>
          <div className="ml-auto flex items-center gap-2.5">
            <Button asChild variant="outline" size="icon" aria-label="Notifications" title="Notifications">
              <Link href={notifications.href} className="relative">
                <Bell />
                {!!notifications.count && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={SPRING}
                    className="bg-destructive absolute top-2 right-2.25 size-2 rounded-full shadow-[0_0_0_2px_white]"
                  />
                )}
              </Link>
            </Button>
            {topbarAction && <div className="hidden sm:block">{topbarAction}</div>}
          </div>
        </header>

        <main className="relative px-4 pt-5 pb-10 sm:px-6 lg:px-7 lg:pt-7">
          <Suspense fallback={<Skeleton className="h-60 rounded-2xl" />}>
            <CurrentSegment>
              {(segment) => (
                // No exit: the router has already swapped children, so an exiting wrapper would hold the new page hidden.
                <motion.div
                  key={segment ?? "home"}
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  className={cn("mx-auto", !wideSegments.includes(segment ?? "") && "max-w-326")}
                >
                  {children}
                </motion.div>
              )}
            </CurrentSegment>
          </Suspense>
        </main>
      </div>

      <CommandMenu
        isOpen={commandsOpen}
        onOpenChange={setCommandsOpen}
        placeholder="Search or jump to…"
        jumpTo={jumpTo}
        useCommands={useCommands}
      />

      <ConfirmDialog
        isOpen={confirmSignOut}
        onOpenChange={setConfirmSignOut}
        title="Sign out?"
        description="You'll need your email and password, or Google, to sign back in."
        confirmLabel="Sign out"
        confirmVariant="dark"
        icon={LogOut}
        tone="neutral"
        onConfirm={signOut}
        isLoading={isSigningOut}
      />
    </div>
  );
};
