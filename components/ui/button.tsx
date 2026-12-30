import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/lib/utils";

// Minimal shadcn-style Button tuned to the site palette (navy glass + saffron).
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-saffron/60 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-saffron px-4 py-2 text-navy hover:bg-saffron/80",
        secondary:
          "bg-white/10 px-4 py-2 text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-white/20",
        outline:
          "border border-white/20 px-4 py-2 text-white hover:border-saffron/60 hover:text-saffron",
        ghost: "px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white",
        destructive: "bg-red-500/20 px-3 py-2 text-red-200 ring-1 ring-red-400/30 hover:bg-red-500/30",
      },
      size: {
        default: "",
        sm: "px-3 py-1.5 text-xs",
        lg: "px-6 py-2.5 text-base",
        icon: "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
