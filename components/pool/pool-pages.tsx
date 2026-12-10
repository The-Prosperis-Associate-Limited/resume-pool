"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { PoolPreview } from "./pool-preview";
import { PoolSearch } from "./pool-search";

const Loading = () => <Skeleton className="h-[60vh] rounded-[18px]" />;

export const PoolSearchPage = function ({
  title,
  lead,
  visuallyHidden,
}: {
  title: string;
  lead: string;
  visuallyHidden?: boolean;
}) {
  return (
    <div className="grid gap-5">
      {visuallyHidden ? <h1 className="sr-only">{title}</h1> : <PageHeader title={title} description={lead} />}
      <Suspense fallback={<Loading />}>
        <PoolSearch />
      </Suspense>
    </div>
  );
};

const Preview = function ({ basePath }: { basePath: string }) {
  const { ref } = useParams<{ ref: string }>();
  return <PoolPreview key={ref} publicRef={decodeURIComponent(ref)} basePath={basePath} />;
};

export const PoolPreviewPage = function ({ basePath }: { basePath: string }) {
  return (
    <Suspense fallback={<Loading />}>
      <Preview basePath={basePath} />
    </Suspense>
  );
};
