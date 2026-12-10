"use client";

import { Home, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect } from "react";
import { BrokenPageArt } from "@/components/illustrations/empty-art";
import { Button } from "@/components/ui/button";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Props {
  error: unknown;
  retry: () => void;
  home?: string;
  className?: string;
}

export const ErrorState = function ({ error, retry, home = "/", className }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      role="alert"
      className={cn(
        "bg-card mx-auto grid max-w-lg place-items-center gap-4 rounded-[22px] border px-6 py-12 text-center shadow-sm",
        className,
      )}
    >
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <BrokenPageArt className="size-auto h-28 w-40" />
      </motion.div>
      <div>
        <h1 className="text-xl font-extrabold tracking-[-0.03em]">This page didn&apos;t load</h1>
        <p className="text-muted-foreground mx-auto mt-1.5 max-w-sm text-sm">
          Something went wrong on our side. Try again; if it keeps happening, tell us at support and quote the code
          below.
        </p>
        {digest && <p className="text-subtle mt-2 font-mono text-xs">Code {digest}</p>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={retry}>
          <RotateCcw /> Try again
        </Button>
        <Button asChild variant="secondary">
          <Link href={home}>
            <Home /> Back to the start
          </Link>
        </Button>
      </div>
    </motion.div>
  );
};
