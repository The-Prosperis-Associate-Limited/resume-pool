"use client";

import { useQuery } from "@tanstack/react-query";
import { Download, FileWarning } from "lucide-react";
import { useEffect, useMemo } from "react";
import { PdfPages } from "@/components/shared/pdf-pages";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";

export const ReceiptViewer = function ({
  url,
  fileName,
  mimeType,
}: {
  url: string;
  fileName: string;
  mimeType: string;
}) {
  const file = useQuery({
    queryKey: ["receipt", url],
    staleTime: Infinity,
    queryFn: async () => (await api.get<Blob>(url, { responseType: "blob" })).data,
  });

  const objectUrl = useMemo(
    () => (file.data ? URL.createObjectURL(new Blob([file.data], { type: mimeType })) : null),
    [file.data, mimeType],
  );
  useEffect(() => () => void (objectUrl && URL.revokeObjectURL(objectUrl)), [objectUrl]);

  if (file.isError) {
    return (
      <div className="bg-page grid h-72 place-items-center rounded-xl border text-center">
        <div>
          <FileWarning className="text-muted-foreground mx-auto size-7" />
          <p className="mt-2 text-sm font-semibold">The receipt couldn&apos;t be loaded</p>
        </div>
      </div>
    );
  }

  if (!objectUrl) return <Skeleton className="h-[480px] rounded-xl" />;

  return (
    <div className="grid gap-2">
      {mimeType === "application/pdf" ? (
        <PdfPages data={file.data as Blob} title={fileName} className="h-[560px] rounded-xl border" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- an object url from an authenticated download
        <img
          src={objectUrl}
          alt={`Receipt ${fileName}`}
          className="bg-page max-h-[640px] w-full rounded-xl border object-contain"
        />
      )}
      <Button asChild variant="outline" size="sm" className="w-fit rounded-lg">
        <a href={objectUrl} download={fileName}>
          <Download /> Download {fileName}
        </a>
      </Button>
    </div>
  );
};
