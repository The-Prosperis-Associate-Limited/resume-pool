import { Skeleton } from "@/components/ui/skeleton";

export const PageSkeleton = function ({ stats = true }: { stats?: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5" aria-busy="true" aria-label="Loading">
      <div className="grid gap-2">
        <Skeleton className="h-3 w-28 rounded-full" />
        <Skeleton className="h-8 w-64 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-96 max-w-full rounded-full" />
      </div>
      {stats && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-32 rounded-[18px]" />
          ))}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="bg-card overflow-hidden rounded-[18px] border">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="border-line-2 flex items-center gap-3 border-b px-5 py-3.5 last:border-b-0">
              <Skeleton className="size-9.5 shrink-0 rounded-full" />
              <div className="grid flex-1 gap-1.5">
                <Skeleton className="h-3.5 w-1/3 rounded-full" />
                <Skeleton className="h-3 w-2/3 rounded-full" />
              </div>
              <Skeleton className="h-5.5 w-16 rounded-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-64 rounded-[18px] max-lg:hidden" />
      </div>
    </div>
  );
};
