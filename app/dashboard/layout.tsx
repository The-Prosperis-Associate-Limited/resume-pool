"use client";

import {
  Bookmark,
  CreditCard,
  FileLock2,
  LayoutDashboard,
  MessagesSquare,
  Search,
  SearchCheck,
  Users,
} from "lucide-react";
import { QuotaCard } from "@/components/billing/quota-card";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { useLiveMessages } from "@/hooks/use-live-messages";
import { useWorkspaceSummary } from "@/hooks/use-workspace-summary";
import { API_ENDPOINTS } from "@/lib/endpoints";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const summary = useWorkspaceSummary();
  useLiveMessages({ prefix: API_ENDPOINTS.client.messages, extraKeys: [API_ENDPOINTS.client.workspaceSummary] });

  const sections: NavSection[] = [
    {
      label: "Workspace",
      items: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { label: "Search talent", href: "/dashboard/search", icon: Search },
        {
          label: "Saved searches",
          href: "/dashboard/saved-searches",
          icon: SearchCheck,
          count: summary?.saved_search_new,
        },
        { label: "Shortlists", href: "/dashboard/shortlists", icon: Bookmark, count: summary?.shortlists },
        { label: "Unlocked CVs", href: "/dashboard/unlocked", icon: FileLock2, count: summary?.unlocked },
        { label: "Messages", href: "/dashboard/messages", icon: MessagesSquare, count: summary?.unread_messages },
      ],
    },
    {
      label: "Company",
      items: [
        { label: "Team", href: "/dashboard/team", icon: Users },
        { label: "Plan & billing", href: "/dashboard/billing", icon: CreditCard },
      ],
    },
  ];

  return (
    <SurfaceShell
      sections={sections}
      home="/dashboard"
      sidebarExtra={(onNavigate) => <QuotaCard onNavigate={onNavigate} />}
    >
      {children}
    </SurfaceShell>
  );
}
