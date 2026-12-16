import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    path.resolve(__dirname, "index.html"),
    path.resolve(__dirname, "src/**/*.{js,ts,jsx,tsx}"),
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#F1F5F9",
          100: "#E2E8F0",
          700: "#1E293B",
          800: "#152033",
          900: "#0F172A",
          950: "#090E1A",
        },
        brand: {
          50: "#F5F3FF",
          100: "#EDE9FE",
          200: "#DDD6FE",
          300: "#C4B5FD",
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
          700: "#6D28D9",
          800: "#5B21B6",
          900: "#4C1D95",
          950: "#2E1065",
        },
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "chat-in": {
          "0%": { opacity: "0", transform: "translateY(16px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "msg-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "orb-glow": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(139, 92, 246, 0.55)" },
          "50%": { boxShadow: "0 0 0 10px rgba(139, 92, 246, 0)" },
        },
        "orb-pulse": {
          "0%, 100%": { transform: "scale(1)", filter: "brightness(1)" },
          "50%": { transform: "scale(1.06)", filter: "brightness(1.2)" },
        },
        "orb-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.6" },
          "100%": { transform: "scale(1.5)", opacity: "0" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.9" },
          "50%": { transform: "scale(1.045)", opacity: "1" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "chat-in": "chat-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "msg-in": "msg-in 260ms ease-out both",
        breathe: "breathe 6s ease-in-out infinite",
        "orb-glow": "orb-glow 2.4s ease-in-out infinite",
        "orb-pulse": "orb-pulse 3s ease-in-out infinite",
        "orb-ring": "orb-ring 2.4s ease-out infinite",
      },
    },
  },
  plugins: [],
};
