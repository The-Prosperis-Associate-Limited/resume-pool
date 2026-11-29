"use client";

import { Banknote, FileCheck2, LayoutDashboard, Receipt } from "lucide-react";
import { SurfaceShell, type NavSection } from "@/components/layout/surface-shell";
import { usePaymentSummary } from "@/hooks/use-payment-summary";
import { useReviewSummary } from "@/hooks/use-review-summary";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const summary = useReviewSummary();
  const payments = usePaymentSummary();

  const sections: NavSection[] = [
    {
      label: "Operations",
      items: [
        { label: "Overview", href: "/admin", icon: LayoutDashboard },
        { label: "CV review", href: "/admin/reviews", icon: FileCheck2, count: summary?.waiting },
      ],
    },
    {
      label: "Billing",
      items: [
        { label: "Payments", href: "/admin/payments", icon: Banknote, count: payments?.pending },
        { label: "Subscriptions", href: "/admin/subscriptions", icon: Receipt },
      ],
    },
  ];

  return (
    <SurfaceShell sections={sections} home="/admin" tone="dark">
      {children}
    </SurfaceShell>
  );
}
