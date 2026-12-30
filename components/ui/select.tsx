import * as React from "react";
import { cn } from "@/src/lib/utils";

// Native select styled to match the rest of the kit, so it stays usable
// inside server-rendered forms without any client-side primitives.
function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-white/20 bg-navy/60 px-3 py-1.5 text-sm text-white outline-none transition-colors focus-visible:border-saffron/60 focus-visible:ring-2 focus-visible:ring-saffron/40 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export { Select };
