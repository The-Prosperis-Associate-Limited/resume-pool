"use client";

import { CreditCard, FileLock2, LayoutDashboard, Search } from "lucide-react";
import { QuotaCard } from "@/components/billing/quota-card";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";

const SECTIONS: NavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Search talent", href: "/dashboard/search", icon: Search },
      { label: "Unlocked CVs", href: "/dashboard/unlocked", icon: FileLock2 },
    ],
  },
  {
    label: "Company",
    items: [{ label: "Plan & billing", href: "/dashboard/billing", icon: CreditCard }],
  },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <SurfaceShell
      sections={SECTIONS}
      home="/dashboard"
      sidebarExtra={(onNavigate) => <QuotaCard onNavigate={onNavigate} />}
    >
      {children}
    </SurfaceShell>
  );
}
