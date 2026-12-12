"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { CvSheetSkeleton } from "@/components/shared/cv-sheet-skeleton";
import { loadPdf } from "@/components/shared/pdf-pages";
import { cn } from "@/lib/utils";

interface Props {
  data: Blob | undefined;
  title: string;
  className?: string;
}

export const PdfThumb = function ({ data, title, className }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [width, setWidth] = useState(0);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!data) return;
    let doc: PDFDocumentProxy | null = null;
    let cancelled = false;

    loadPdf(data)
      .then((loaded) => {
        if (cancelled) return void loaded.loadingTask.destroy();
        doc = loaded;
        setPdf(loaded);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      setPdf(null);
      setDrawn(false);
      void doc?.loadingTask.destroy();
    };
  }, [data]);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pdf || !width) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;

    void Promise.resolve()
      .then(() => pdf.getPage(1))
      .then((page) => {
        if (cancelled || !canvas.current) return;
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (width / base.width) * (window.devicePixelRatio || 1) });
        canvas.current.width = Math.floor(viewport.width);
        canvas.current.height = Math.floor(viewport.height);
        task = page.render({ canvas: canvas.current, viewport });
        task.promise.then(() => !cancelled && setDrawn(true)).catch(() => undefined);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, width]);

  return (
    <div ref={frame} className={cn("relative aspect-[1/1.414] overflow-hidden bg-white", className)}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={title}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-300",
          drawn ? "opacity-100" : "opacity-0",
        )}
      />
      {!drawn && <CvSheetSkeleton className="absolute inset-0" />}
    </div>
  );
};
