"use client";

import {
  Banknote,
  BarChart3,
  Building2,
  FileCheck2,
  Flag,
  Gauge,
  LayoutDashboard,
  Receipt,
  Settings,
  ShieldCheck,
  Tags,
  UserRound,
  Users,
  UserX,
} from "lucide-react";
import { PasswordGate } from "@/components/admin/ops/password-gate";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { useAdminCounts } from "@/hooks/use-admin-counts";
import { useSession } from "@/hooks/use-session";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const mustChange = !!user?.admin?.must_change_password;
  const counts = useAdminCounts(!!user && !mustChange);

  if (mustChange) return <PasswordGate />;

  const sections: NavSection[] = [
    {
      label: "Operations",
      items: [
        { label: "Overview", href: "/admin", icon: LayoutDashboard },
        { label: "Insights", href: "/admin/insights", icon: BarChart3 },
        { label: "CV review", href: "/admin/reviews", icon: FileCheck2, count: counts?.reviews_waiting },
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
      label: "Account",
      items: [
        ...(user?.admin?.role === "SUPER_ADMIN"
          ? [{ label: "Admin team", href: "/admin/team", icon: ShieldCheck }]
          : []),
        { label: "Settings", href: "/admin/settings", icon: Settings },
      ],
    },
  ];

  return (
    <SurfaceShell sections={sections} home="/admin" tone="dark">
      {children}
    </SurfaceShell>
  );
}
