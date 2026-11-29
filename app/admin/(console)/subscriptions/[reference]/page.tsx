"use client";

import { useParams } from "next/navigation";
import { SubscriptionDetail } from "@/components/admin/payments/subscription-detail";

export default function SubscriptionRoute() {
  const { reference } = useParams<{ reference: string }>();

  return <SubscriptionDetail key={reference} reference={reference} />;
}
