import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// shadcn-style class merge helper used by every components/ui primitive.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
