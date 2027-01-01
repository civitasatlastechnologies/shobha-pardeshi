"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

function isAdminPath(pathname: string): boolean {
  return pathname.includes("/admin");
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // Admin pages keep the fixed royal dark palette: force the dark class so
    // dark: variants and dark tokens always apply there, whatever the stored
    // site theme is.
    if (isAdminPath(window.location.pathname)) {
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add("dark");
      return;
    }
    // Default is always light; only use stored value if user explicitly chose dark
    const stored = localStorage.getItem("theme") as Theme | null;
    const initial: Theme = stored === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(initial);
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      if (!isAdminPath(window.location.pathname)) {
        localStorage.setItem("theme", next);
        document.documentElement.classList.remove("dark", "light");
        document.documentElement.classList.add(next);
      }
      return next;
    });
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
