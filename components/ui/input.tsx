import * as React from "react";
import { cn } from "cn";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-input file:text-foreground placeholder:text-subtle focus-visible:border-brand-600 focus-visible:ring-brand-600/15 aria-invalid:border-destructive aria-invalid:ring-destructive/10 h-10.5 w-full min-w-0 rounded-[11px] border bg-white px-3.5 py-1 text-base transition-[border-color,box-shadow] duration-200 outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-4 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-4 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
