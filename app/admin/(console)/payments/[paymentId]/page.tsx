"use client";

import { useParams } from "next/navigation";
import { PaymentReview } from "@/components/admin/payments/payment-review";

export default function PaymentRoute() {
  const { paymentId } = useParams<{ paymentId: string }>();

  return <PaymentReview key={paymentId} paymentId={paymentId} />;
}
