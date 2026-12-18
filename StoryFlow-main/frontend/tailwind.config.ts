import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dawn: {
          50: "#fffdf7",
          100: "#fef5df",
          300: "#f6d9a8",
          500: "#ecb876",
          700: "#b57744",
        },
        skyglass: {
          100: "#e7f4ff",
          300: "#b8dcf5",
          500: "#6ea7ce",
          700: "#2f5c7d",
        },
        moss: {
          100: "#dfe9de",
          500: "#799173",
          700: "#4f604a",
        },
      },
      boxShadow: {
        soft: "0 12px 36px rgba(47, 92, 125, 0.18)",
      },
      animation: {
        floatIn: "floatIn 0.8s ease-out forwards",
        drift: "drift 8s ease-in-out infinite",
        credits: "credits var(--credits-duration, 70s) linear forwards",
      },
      keyframes: {
        floatIn: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -10px, 0)" },
        },
        credits: {
          "0%": { transform: "translateY(var(--credits-start, 0%))" },
          "100%": { transform: "translateY(var(--credits-end, -120%))" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
