"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { COUNT_UP_MS, EASE_OUT } from "@/lib/motion";

interface Props {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

const format = (value: number, decimals: number) =>
  value.toLocaleString("en-NG", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const CountUp = function ({ value, decimals = 0, prefix = "", suffix = "", className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, { duration: COUNT_UP_MS / 1000, ease: EASE_OUT, onUpdate: setShown });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {format(reduce ? value : shown, decimals)}
      {suffix}
    </span>
  );
};
