import * as React from "react";
import { cn } from "@/src/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-20 w-full rounded-lg border border-white/20 bg-navy/60 px-3 py-2 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus-visible:border-saffron/60 focus-visible:ring-2 focus-visible:ring-saffron/40 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
