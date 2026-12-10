"use client";

import {
  Bell,
  Bookmark,
  CreditCard,
  FileLock2,
  LayoutDashboard,
  MessagesSquare,
  Search,
  SearchCheck,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { QuotaCard } from "@/components/billing/quota-card";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { Button } from "@/components/ui/button";
import { useClientCommands } from "@/hooks/use-client-commands";
import { useLiveMessages } from "@/hooks/use-live-messages";
import { useNotificationCount } from "@/hooks/use-notification-count";
import { useSession } from "@/hooks/use-session";
import { useWorkspaceSummary } from "@/hooks/use-workspace-summary";
import { API_ENDPOINTS } from "@/lib/endpoints";

export const ClientShell = function ({ children }: { children: React.ReactNode }) {
  const summary = useWorkspaceSummary();
  const { user } = useSession();
  useLiveMessages({ prefix: API_ENDPOINTS.client.messages, extraKeys: [API_ENDPOINTS.client.workspaceSummary] });
  const notifications = useNotificationCount([API_ENDPOINTS.client.workspaceSummary]);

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
          countTone: "new",
        },
        { label: "Shortlists", href: "/dashboard/shortlists", icon: Bookmark, count: summary?.shortlists },
        { label: "Unlocked CVs", href: "/dashboard/unlocked", icon: FileLock2, count: summary?.unlocked },
        { label: "Messages", href: "/dashboard/messages", icon: MessagesSquare, count: summary?.unread_messages },
        { label: "Notifications", href: "/dashboard/notifications", icon: Bell, count: notifications },
      ],
    },
    {
      label: "Company",
      items: [
        { label: "Team", href: "/dashboard/team", icon: Users },
        { label: "Plan & billing", href: "/dashboard/billing", icon: CreditCard },
        { label: "Settings", href: "/dashboard/settings", icon: Settings },
      ],
    },
  ];

  return (
    <SurfaceShell
      sections={sections}
      home="/dashboard"
      brandSub={user?.client_account?.company?.name ?? "by Prosperis"}
      searchPlaceholder="Search talent, saved searches or pages"
      useCommands={useClientCommands}
      notifications={{ href: "/dashboard/notifications", count: notifications }}
      sidebarExtra={(onNavigate) => <QuotaCard onNavigate={onNavigate} />}
      topbarAction={
        <Button asChild>
          <Link href="/dashboard/search">
            <Search /> Search talent
          </Link>
        </Button>
      }
    >
      {children}
    </SurfaceShell>
  );
};
