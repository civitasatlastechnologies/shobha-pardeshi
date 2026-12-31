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
        navy: { DEFAULT: "#0a0f2e", mid: "#0d1340", light: "#1a2460" },
        royalBlue: "#0a0f2e",
        gold: { DEFAULT: "#c9a84c", light: "#f0d080", dark: "#a07820" },
        cream: "#FFF8F0",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        "gold-glow": "0 0 20px rgba(201,168,76,0.3), 0 0 40px rgba(201,168,76,0.1)",
        "gold-glow-lg": "0 0 40px rgba(201,168,76,0.4), 0 0 80px rgba(201,168,76,0.15)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "33%": { transform: "translateY(-18px) translateX(8px)" },
          "66%": { transform: "translateY(-8px) translateX(-12px)" },
        },
        "float-medium": {
          "0%, 100%": { transform: "translateY(0px) translateX(0px) scale(1)" },
          "50%": { transform: "translateY(-25px) translateX(15px) scale(1.05)" },
        },
        "float-fast": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.12", transform: "scale(1)" },
          "50%": { opacity: "0.22", transform: "scale(1.08)" },
        },
        "pulse-gold": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(201,168,76,0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(201,168,76,0.4)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "geometric-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "pulse-saffron": {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(255,107,0,0.4)" },
          "70%": { boxShadow: "0 0 0 10px rgba(255,107,0,0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.7s ease-out both",
        "float-slow": "float-slow 12s ease-in-out infinite",
        "float-medium": "float-medium 8s ease-in-out infinite",
        "float-fast": "float-fast 6s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
        "pulse-glow": "pulse-glow 7s ease-in-out infinite",
        "pulse-gold": "pulse-gold 3s ease-in-out infinite",
        shimmer: "shimmer 4s linear infinite",
        "geometric-spin": "geometric-spin 20s linear infinite",
        "pulse-saffron": "pulse-saffron 2s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
