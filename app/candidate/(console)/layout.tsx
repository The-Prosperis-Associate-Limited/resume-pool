"use client";

import { Bell, LayoutDashboard, LockOpen, MessagesSquare, Settings } from "lucide-react";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { useCandidateCommands } from "@/hooks/use-candidate-commands";
import { useGetData } from "@/hooks/use-get-data";
import { useLiveMessages } from "@/hooks/use-live-messages";
import { useNotificationCount } from "@/hooks/use-notification-count";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { CandidateDashboard } from "@/types/dashboard";
import type { UnreadCount } from "@/types/messaging";
import type { APIResponse } from "@/types/response";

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

  const sections: NavSection[] = [
    {
      label: "My profile",
      items: [
        { label: "Overview", href: "/candidate", icon: LayoutDashboard },
        { label: "Unlocks", href: "/candidate/unlocks", icon: LockOpen, count: dashboard?.data.stats.unlocks.total },
        { label: "Messages", href: "/candidate/messages", icon: MessagesSquare, count: data?.data.unread },
        { label: "Notifications", href: "/candidate/notifications", icon: Bell, count: notifications },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Settings", href: "/candidate/settings", icon: Settings }],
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
    >
      {children}
    </SurfaceShell>
  );
}
