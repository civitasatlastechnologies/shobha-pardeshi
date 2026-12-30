import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./i18n/**/*.{ts,tsx}",
    "./middleware.ts",
  ],
  theme: {
    extend: {
      colors: {
        saffron: { DEFAULT: "#FF6B00", light: "#FF8C38", dark: "#D45A00" },
        bjpgreen: { DEFAULT: "#138808", light: "#1aaa0a", dark: "#0d5c05" },
        navy: { DEFAULT: "#0F172A", mid: "#1E293B", light: "#334155" },
        cream: "#FFF8F0",
        gold: "#FFD700",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "geometric-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pulse-saffron": {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(255,107,0,0.4)" },
          "70%": { boxShadow: "0 0 0 10px rgba(255,107,0,0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.7s ease-out both",
        "geometric-spin": "geometric-spin 20s linear infinite",
        float: "float 3s ease-in-out infinite",
        "pulse-saffron": "pulse-saffron 2s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
