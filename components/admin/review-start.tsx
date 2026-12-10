"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ReviewQueueArt } from "@/components/illustrations/empty-art";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useReviewQueue } from "./review-queue";

export const ReviewStart = function () {
  const router = useRouter();
  const { items, searching } = useReviewQueue();
  const first = items?.[0];

  useEffect(() => {
    if (first) router.replace(`/admin/reviews/${first.profile_id}`);
  }, [first, router]);

  if (!items || first) return <Skeleton className="m-4 h-[60vh] rounded-2xl xl:h-[calc(100%-2rem)]" />;

  return (
    <div className="bg-page grid h-full min-h-[50vh] place-items-center">
      <EmptyState
        art={<ReviewQueueArt className="size-28" />}
        title={searching ? "Nothing matches" : "Queue clear"}
        description={
          searching
            ? "No profile waiting for review matches this filter."
            : "Nothing is waiting. New submissions land here, oldest first."
        }
        className="border-0 bg-transparent"
      />
    </div>
  );
};
