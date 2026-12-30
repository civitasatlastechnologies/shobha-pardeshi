import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-saffron/20 text-saffron ring-1 ring-saffron/40",
        secondary: "bg-white/10 text-white ring-1 ring-white/20",
        success: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
        warning: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
        destructive: "bg-red-500/15 text-red-300 ring-1 ring-red-400/30",
        outline: "border border-white/20 text-white/70",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
