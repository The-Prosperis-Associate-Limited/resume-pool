"use client";

import {
  Bell,
  EyeOff,
  FileText,
  LayoutDashboard,
  LockOpen,
  MessagesSquare,
  Pencil,
  Settings,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { QuickWinCard } from "@/components/candidate/quick-win-card";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { Button } from "@/components/ui/button";
import { useCandidateCommands } from "@/hooks/use-candidate-commands";
import { useGetData } from "@/hooks/use-get-data";
import { useLiveMessages } from "@/hooks/use-live-messages";
import { useNotificationCount } from "@/hooks/use-notification-count";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { CandidateDashboard } from "@/types/dashboard";
import type { UnreadCount } from "@/types/messaging";
import type { APIResponse } from "@/types/response";

const PROFILE_HREF = "/candidate/onboarding/personal?from=profile";

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  const { data } = useGetData<APIResponse<UnreadCount>>({
    url: API_ENDPOINTS.candidate.messagesUnread,
    staleTime: 30_000,
    refetchInterval: 60_000,
    silentErrors: true,
  });
  const { data: dashboard } = useGetData<APIResponse<CandidateDashboard>>({
    url: API_ENDPOINTS.candidate.dashboard,
    staleTime: 60_000,
    silentErrors: true,
  });
  const notifications = useNotificationCount([API_ENDPOINTS.candidate.dashboard, API_ENDPOINTS.candidate.profile]);
  useLiveMessages({ prefix: API_ENDPOINTS.candidate.messages });

  const listed = dashboard && dashboard.data.status !== "REMOVED";

  const sections: NavSection[] = [
    {
      label: "My profile",
      items: [
        { label: "Overview", href: "/candidate", icon: LayoutDashboard },
        { label: "My profile", href: PROFILE_HREF, icon: UserRound },
        { label: "CV", href: "/candidate/onboarding/cv?from=profile", icon: FileText },
        {
          label: "Who unlocked me",
          href: "/candidate/unlocks",
          icon: LockOpen,
          count: dashboard?.data.stats.unlocks.total,
        },
        { label: "Messages", href: "/candidate/messages", icon: MessagesSquare, count: data?.data.unread },
      ],
    },
    {
      label: "Account",
      items: [
        { label: "Privacy & hidden", href: "/candidate/onboarding/privacy?from=profile", icon: EyeOff },
        { label: "Notifications", href: "/candidate/notifications", icon: Bell, count: notifications },
        { label: "Settings", href: "/candidate/settings", icon: Settings },
      ],
    },
  ];

  return (
    <SurfaceShell
      sections={sections}
      home="/candidate"
      brandSub="Candidate"
      searchPlaceholder="Jump to a page or action"
      useCommands={useCandidateCommands}
      notifications={{ href: "/candidate/notifications", count: notifications }}
      sidebarExtra={(onNavigate) => <QuickWinCard strength={dashboard?.data.strength} onNavigate={onNavigate} />}
      topbarAction={
        listed && (
          <Button asChild variant="outline" size="sm">
            <Link href={PROFILE_HREF}>
              <Pencil /> Edit profile
            </Link>
          </Button>
        )
      }
    >
      {children}
    </SurfaceShell>
  );
}
