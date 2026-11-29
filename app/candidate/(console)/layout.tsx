"use client";

import { LayoutDashboard, MessagesSquare } from "lucide-react";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { useGetData } from "@/hooks/use-get-data";
import { useLiveMessages } from "@/hooks/use-live-messages";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { UnreadCount } from "@/types/messaging";
import type { APIResponse } from "@/types/response";

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  const { data } = useGetData<APIResponse<UnreadCount>>({
    url: API_ENDPOINTS.candidate.messagesUnread,
    staleTime: 30_000,
    refetchInterval: 60_000,
    silentErrors: true,
  });
  useLiveMessages({ prefix: API_ENDPOINTS.candidate.messages });

  const sections: NavSection[] = [
    {
      label: "My profile",
      items: [
        { label: "Overview", href: "/candidate", icon: LayoutDashboard },
        { label: "Messages", href: "/candidate/messages", icon: MessagesSquare, count: data?.data.unread },
      ],
    },
  ];

  return (
    <SurfaceShell sections={sections} home="/candidate">
      {children}
    </SurfaceShell>
  );
}
