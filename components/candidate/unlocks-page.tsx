"use client";

import { useState } from "react";
import { UnlockedCvArt } from "@/components/illustrations/empty-art";
import { Reveal } from "@/components/motion/motion-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { UnlocksPage as Page } from "@/types/dashboard";
import { UnlockRow } from "./dashboard/unlock-row";

export const UnlocksPage = function () {
  const [page, setPage] = useState(1);
  const { data } = useGetData<Page>({ url: API_ENDPOINTS.candidate.unlocks(page), staleTime: 0 });

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Who unlocked your CV</h1>
        <p className="text-muted-foreground mt-1">
          Every company here paid to see your full CV, name and contact details. Expect to hear from them by phone,
          email or a message here.
        </p>
      </div>

      {!data ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : data.data.length === 0 ? (
        <EmptyState
          art={<UnlockedCvArt className="h-24 w-32" />}
          title="No unlocks yet"
          description="When a company unlocks your CV, it appears here and we email you, so you always know who has your details."
        />
      ) : (
        <Reveal key={page} className="rounded-2xl border bg-white px-5 py-1">
          <ul className="divide-y">
            {data.data.map((unlock) => (
              <UnlockRow key={`${unlock.company.name}-${unlock.unlocked_at}`} unlock={unlock} exact />
            ))}
          </ul>
        </Reveal>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-muted-foreground tabular-nums">
            Page {data.page} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
