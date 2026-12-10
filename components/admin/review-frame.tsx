"use client";

import { Suspense } from "react";
import { ReviewQueue, ReviewQueueProvider } from "./review-queue";

export const ReviewFrame = function ({ children }: { children: React.ReactNode }) {
  return (
    <ReviewQueueProvider>
      <div className="-mx-4 -mt-5 grid grid-cols-[minmax(0,1fr)] bg-white sm:-mx-6 lg:-mx-0 lg:mt-0 lg:overflow-hidden lg:rounded-[18px] lg:border lg:shadow-xs xl:h-[calc(100dvh-8.25rem)] xl:grid-cols-[270px_minmax(0,1fr)] 2xl:grid-cols-[300px_minmax(0,1fr)]">
        <Suspense>
          <ReviewQueue />
        </Suspense>
        <div className="min-w-0 xl:min-h-0">{children}</div>
      </div>
    </ReviewQueueProvider>
  );
};
