"use client";

import { FileWarning, Minus, Plus, ScanLine } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ZOOMS = [0.6, 0.8, 1, 1.25, 1.5, 2];
const MAX_SHEET = 820;
const GUTTER = 24;

interface Props {
  data: Blob;
  title: string;
  className?: string;
}

export const loadPdf = async (data: Blob) => {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

  return pdfjs.getDocument({ data: new Uint8Array(await data.arrayBuffer()) }).promise;
};

const Sheet = function ({
  pdf,
  number,
  width,
  title,
}: {
  pdf: PDFDocumentProxy;
  number: number;
  width: number;
  title: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(1.414);

  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;

    // getPage throws synchronously once the document is destroyed, which would reach the error boundary.
    void Promise.resolve()
      .then(() => pdf.getPage(number))
      .then((page) => {
        if (cancelled || !canvas.current) return;
        const base = page.getViewport({ scale: 1 });
        const dpr = window.devicePixelRatio || 1;
        const viewport = page.getViewport({ scale: (width / base.width) * dpr });

        setRatio(base.height / base.width);
        canvas.current.width = Math.floor(viewport.width);
        canvas.current.height = Math.floor(viewport.height);
        task = page.render({ canvas: canvas.current, viewport });
        task.promise.catch(() => undefined);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, number, width]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={`${title}, page ${number} of ${pdf.numPages}`}
      className="shadow-card mx-auto block shrink-0 rounded-[6px] bg-white"
      style={{ width, height: width * ratio }}
    />
  );
};

export const PdfPages = function ({ data, title, className }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);
  const [space, setSpace] = useState(0);
  const [zoom, setZoom] = useState(2);

  useEffect(() => {
    let doc: PDFDocumentProxy | null = null;
    let cancelled = false;

    loadPdf(data)
      .then((loaded) => {
        if (cancelled) return void loaded.loadingTask.destroy();
        doc = loaded;
        setPdf(loaded);
      })
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
      setPdf(null);
      void doc?.loadingTask.destroy();
    };
  }, [data]);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setSpace(Math.floor(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const fit = Math.max(0, Math.min(space - GUTTER * 2, MAX_SHEET));
  const width = Math.round(fit * ZOOMS[zoom]);

  return (
    <div className={cn("bg-sunk relative flex flex-col overflow-hidden", className)}>
      <div className="border-line-2 flex items-center justify-between gap-2 border-b bg-white/80 px-3 py-2 backdrop-blur">
        <p className="text-muted-foreground text-xs font-semibold tabular-nums">
          {pdf ? `${pdf.numPages} page${pdf.numPages === 1 ? "" : "s"}` : failed ? "" : "Loading…"}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Zoom out"
            disabled={zoom === 0}
            onClick={() => setZoom(zoom - 1)}
          >
            <Minus />
          </Button>
          <span className="w-11 text-center text-xs font-semibold tabular-nums">{Math.round(ZOOMS[zoom] * 100)}%</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Zoom in"
            disabled={zoom === ZOOMS.length - 1}
            onClick={() => setZoom(zoom + 1)}
          >
            <Plus />
          </Button>
          <Button variant="ghost" size="xs" disabled={zoom === 2} onClick={() => setZoom(2)}>
            <ScanLine /> Fit
          </Button>
        </div>
      </div>

      <div ref={frame} className="min-h-0 flex-1 overflow-auto">
        {failed ? (
          <div className="grid h-full min-h-60 place-items-center p-6 text-center text-sm">
            <div className="grid justify-items-center gap-2">
              <FileWarning className="text-muted-foreground size-7" />
              <p className="font-semibold">This PDF couldn&apos;t be shown.</p>
              <p className="text-muted-foreground">Download it to read it.</p>
            </div>
          </div>
        ) : !pdf || !width ? (
          <div className="grid gap-4 p-6">
            <Skeleton className="mx-auto aspect-[1/1.414] w-full max-w-[820px] rounded-[6px] bg-white/70" />
          </div>
        ) : (
          <div className="grid w-max min-w-full justify-items-center gap-4" style={{ padding: GUTTER }}>
            {Array.from({ length: pdf.numPages }, (_, index) => (
              <Sheet key={index} pdf={pdf} number={index + 1} width={width} title={title} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
