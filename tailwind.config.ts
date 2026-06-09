import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B132B",
        "navy-2": "#1C2541",
        teal: "#00A896",
        "deep-teal": "#028090",
        "card-tint": "#F1FAF8",
        copy: "#1B2733",
        muted: "#5B6B79",
        gold: "#F2B705",
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui"],
        heading: ["var(--font-heading)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 18px 60px rgba(11, 19, 43, 0.12)",
        lift: "0 12px 30px rgba(11, 19, 43, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
