"use client";

import {
  Banknote,
  Bell,
  BarChart3,
  Building2,
  FileCheck2,
  Flag,
  Gauge,
  LayoutDashboard,
  Newspaper,
  Receipt,
  Settings,
  ShieldCheck,
  Tags,
  UserRound,
  Users,
  UserX,
} from "lucide-react";
import Link from "next/link";
import { PasswordGate } from "@/components/admin/ops/password-gate";
import { ReviewSessionCard } from "@/components/admin/review-session-card";
import { ReviewTurnaroundCard } from "@/components/admin/review-turnaround-card";
import { Button } from "@/components/ui/button";
import { useAdminCommands } from "@/hooks/use-admin-commands";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { useAdminCounts } from "@/hooks/use-admin-counts";
import { useNotificationCount } from "@/hooks/use-notification-count";
import { useSession } from "@/hooks/use-session";
import { API_ENDPOINTS } from "@/lib/endpoints";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const mustChange = !!user?.admin?.must_change_password;
  const counts = useAdminCounts(!!user && !mustChange);
  const notifications = useNotificationCount([API_ENDPOINTS.admin.counts]);

  if (mustChange) return <PasswordGate />;

  const sections: NavSection[] = [
    {
      label: "Operations",
      items: [
        { label: "Overview", href: "/admin", icon: LayoutDashboard },
        { label: "Insights", href: "/admin/insights", icon: BarChart3 },
        {
          label: "CV review",
          href: "/admin/reviews",
          icon: FileCheck2,
          count: counts?.reviews_waiting,
          countTone: counts?.reviews_overdue ? "hot" : "default",
        },
        { label: "Reports", href: "/admin/reports", icon: Flag, count: counts?.reports_open },
        { label: "Abuse watch", href: "/admin/abuse", icon: Gauge, count: counts?.abuse_open },
      ],
    },
    {
      label: "People",
      items: [
        { label: "Candidates", href: "/admin/candidates", icon: UserRound },
        { label: "Clients", href: "/admin/clients", icon: Users },
        { label: "Companies", href: "/admin/companies", icon: Building2 },
        { label: "Deleted accounts", href: "/admin/erasures", icon: UserX },
      ],
    },
    {
      label: "Billing",
      items: [
        { label: "Payments", href: "/admin/payments", icon: Banknote, count: counts?.payments_pending },
        { label: "Subscriptions", href: "/admin/subscriptions", icon: Receipt },
        { label: "Plans & pricing", href: "/admin/plans", icon: Tags },
      ],
    },
    {
      label: "Website",
      items: [{ label: "Articles", href: "/admin/articles", icon: Newspaper }],
    },
    {
      label: "Account",
      items: [
        ...(user?.admin?.role === "SUPER_ADMIN"
          ? [{ label: "Admin team", href: "/admin/team", icon: ShieldCheck }]
          : []),
        { label: "Notifications", href: "/admin/notifications", icon: Bell, count: notifications },
        { label: "Settings", href: "/admin/settings", icon: Settings },
      ],
    },
  ];

  return (
    <SurfaceShell
      sections={sections}
      home="/admin"
      tone="dark"
      wideSegments={["reviews"]}
      brandSub="Admin console"
      searchPlaceholder="Find a candidate (RP-…), company or subscription"
      useCommands={useAdminCommands}
      notifications={{ href: "/admin/notifications", count: notifications }}
      sidebarExtra={(onNavigate, segment) =>
        segment === "reviews" ? <ReviewSessionCard /> : <ReviewTurnaroundCard counts={counts} onNavigate={onNavigate} />
      }
      topbarAction={
        <Button asChild variant="dark">
          <Link href="/admin/reviews">
            <FileCheck2 /> Start reviewing
          </Link>
        </Button>
      }
    >
      {children}
    </SurfaceShell>
  );
}
