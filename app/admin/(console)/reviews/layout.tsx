import type { Metadata } from "next";
import { ReviewFrame } from "@/components/admin/review-frame";

export const metadata: Metadata = { title: "Review queue" };

export default function ReviewsLayout({ children }: { children: React.ReactNode }) {
  return <ReviewFrame>{children}</ReviewFrame>;
}
