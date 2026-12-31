"use client";

import { useTheme } from "@/components/ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-saffron/60 hover:text-saffron"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? "☀️ Day" : "🌙 Night"}
    </button>
  );
}
