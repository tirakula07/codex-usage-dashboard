import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-border": "hsl(var(--card-border))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        "accent-cyan": "hsl(var(--accent-cyan))",
        "accent-violet": "hsl(var(--accent-violet))",
        "accent-emerald": "hsl(var(--accent-emerald))",
        "accent-amber": "hsl(var(--accent-amber))",
        "accent-rose": "hsl(var(--accent-rose))",
        border: "hsl(var(--card-border))",
        input: "hsl(var(--card-border))",
        ring: "hsl(var(--accent-cyan))",
        primary: "hsl(var(--accent-cyan))",
        "primary-foreground": "hsl(218 38% 7%)",
        secondary: "hsl(var(--muted))",
        "secondary-foreground": "hsl(var(--foreground))",
        destructive: "hsl(var(--accent-rose))",
        "destructive-foreground": "hsl(var(--foreground))",
      },
      borderRadius: {
        lg: "0.65rem",
        md: "0.45rem",
        sm: "0.35rem",
      },
      boxShadow: {
        glow: "0 0 42px hsl(var(--accent-cyan) / 0.14)",
      },
      keyframes: {
        "radial-drift": {
          "0%, 100%": { transform: "translate3d(-2%, -1%, 0) scale(1)" },
          "50%": { transform: "translate3d(2%, 1%, 0) scale(1.04)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        blink: {
          "0%, 45%": { opacity: "1" },
          "46%, 100%": { opacity: "0" },
        },
      },
      animation: {
        "radial-drift": "radial-drift 18s ease-in-out infinite",
        shimmer: "shimmer 1.6s ease-in-out infinite",
        blink: "blink 1.1s steps(1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
