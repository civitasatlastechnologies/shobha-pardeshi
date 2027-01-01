"use client";

import * as React from "react";
import { cn } from "@/src/lib/utils";

/**
 * Animated toggle switch backed by a real hidden checkbox so it works in
 * server-action forms (name/value semantics) AND as a controlled component.
 *
 * The thumb slides left→right on check via inline style driven by React state
 * rather than CSS peer selectors, which don't reach across non-sibling DOM
 * nodes in Tailwind and caused the frozen-thumb bug.
 */
function Switch({
  className,
  checked: controlledChecked,
  defaultChecked,
  onChange,
  ...props
}: React.ComponentProps<"input">) {
  const isControlled = controlledChecked !== undefined;
  const [internalChecked, setInternalChecked] = React.useState(
    defaultChecked ?? false,
  );
  const isChecked = isControlled ? controlledChecked : internalChecked;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isControlled) setInternalChecked(e.target.checked);
    onChange?.(e);
  }

  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2">
      <input
        type="checkbox"
        data-slot="switch"
        checked={isControlled ? controlledChecked : undefined}
        defaultChecked={isControlled ? undefined : defaultChecked}
        onChange={handleChange}
        className={cn("sr-only", className)}
        {...props}
      />
      {/* Track */}
      <span
        aria-hidden
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors duration-200",
          isChecked
            ? "border-saffron/60 bg-saffron"
            : "border-white/20 bg-white/20",
        )}
      >
        {/* Thumb */}
        <span
          className="absolute top-0.5 inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200"
          style={{ transform: isChecked ? "translateX(1.25rem)" : "translateX(0.125rem)" }}
        />
      </span>
    </label>
  );
}

export { Switch };
