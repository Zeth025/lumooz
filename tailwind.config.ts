import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "rgb(var(--c-cream) / <alpha-value>)",
        card: "rgb(var(--c-card) / <alpha-value>)",
        navy: "rgb(var(--c-navy) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        muted: "rgb(var(--c-muted) / <alpha-value>)",
        mist: "rgb(var(--c-mist) / <alpha-value>)",
        sand: "rgb(var(--c-sand) / <alpha-value>)",
        btn: "rgb(var(--c-btn) / <alpha-value>)",
        btnfg: "rgb(var(--c-btnfg) / <alpha-value>)",
        lavender: "#B4A0FF",
        lilac: "#C9B8FF",
        butter: "#FFE58F",
        mint: "#A8E6CF",
        peach: "#FFD7C2"
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 10px 30px rgba(80, 60, 120, 0.08)",
        phone: "0 30px 80px rgba(90, 70, 160, 0.28)",
        fab: "0 12px 24px rgba(26, 28, 41, 0.28)"
      },
      borderRadius: {
        "3xl": "24px",
        "4xl": "32px"
      }
    }
  },
  plugins: []
};

export default config;
