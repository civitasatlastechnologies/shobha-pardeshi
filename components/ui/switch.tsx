import * as React from "react";
import { cn } from "@/src/lib/utils";

// Form-friendly switch: a styled checkbox that participates in native form
// submits (name/value semantics), so server components can read `visible`.
function Switch({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        data-slot="switch"
        className={cn(
          "peer sr-only",
          className,
        )}
        {...props}
      />
      <span className="relative inline-flex h-5 w-9 items-center rounded-full bg-white/20 ring-1 ring-white/20 transition-colors peer-checked:bg-saffron peer-focus-visible:ring-2 peer-focus-visible:ring-saffron/60">
        <span className="absolute left-0.5 size-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  );
}

export { Switch };
