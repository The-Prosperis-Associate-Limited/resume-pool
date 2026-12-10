import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Loader2 } from "lucide-react";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-[background-color,border-color,box-shadow,color,transform] duration-200 ease-smooth outline-none select-none focus-visible:ring-4 focus-visible:ring-brand-600/20 active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-brand hover:bg-brand-700",
        dark: "bg-ink text-white shadow-[0_6px_16px_-8px_rgb(11_19_36/0.6)] hover:bg-slate-800",
        outline:
          "border-border bg-white text-foreground shadow-xs hover:border-slate-300 hover:bg-slate-50/60 aria-expanded:bg-slate-50",
        secondary: "bg-line-2 text-ink-2 hover:bg-slate-200/70 aria-expanded:bg-slate-200/70",
        soft: "bg-brand-50 text-brand-700 hover:bg-brand-100",
        ghost: "text-ink-2 hover:bg-line-2 hover:text-foreground aria-expanded:bg-line-2",
        destructive: "border-red-200 bg-white text-destructive hover:bg-danger-50 focus-visible:ring-destructive/20",
        danger:
          "bg-destructive text-white shadow-[0_6px_16px_-8px_rgb(220_38_38/0.6)] hover:bg-red-700 focus-visible:ring-destructive/25",
        glass: "border-white/20 bg-white/12 text-white backdrop-blur-md hover:bg-white/22",
        white: "bg-white text-brand-900 shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)] hover:bg-brand-50",
        link: "h-auto! px-0! text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 rounded-[11px] px-4 text-[13.5px]",
        xs: "h-6.5 gap-1.5 rounded-[7px] px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 rounded-[9px] px-3 text-[12.5px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 rounded-[13px] px-5.5 text-[15px]",
        icon: "size-10 rounded-[11px]",
        "icon-xs": "size-6.5 rounded-[7px] [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 rounded-[9px] [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12 rounded-[13px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  isLoading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {isLoading && <Loader2 className="animate-spin" />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
