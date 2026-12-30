import * as React from "react";
import { cn } from "@/src/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-white/20 bg-navy/60 px-3 py-1.5 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus-visible:border-saffron/60 focus-visible:ring-2 focus-visible:ring-saffron/40 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
