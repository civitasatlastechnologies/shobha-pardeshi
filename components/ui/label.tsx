import * as React from "react";
import { cn } from "@/src/lib/utils";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "text-xs font-medium uppercase tracking-wide text-white/70 select-none",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
