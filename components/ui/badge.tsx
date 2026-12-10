import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

const badgeVariants = cva(
  "group/badge inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.25 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-brand-700",
        secondary: "bg-line-2 text-ink-2 [a]:hover:bg-slate-200",
        brand: "bg-brand-50 text-brand-700",
        success: "bg-success-50 text-success",
        warning: "bg-warn-50 text-warn",
        destructive: "bg-danger-50 text-destructive",
        info: "bg-info-50 text-info",
        violet: "bg-violet-50 text-violet",
        highlight: "bg-highlight-50 text-warn",
        dark: "bg-brand-900 text-white",
        outline: "bg-transparent text-ink-2 shadow-[inset_0_0_0_1px_var(--border)] [a]:hover:bg-line-2",
        ghost: "hover:bg-line-2",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
