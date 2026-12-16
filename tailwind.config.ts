import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Semantic design token bindings
        background: "var(--background)",
        surface: {
          DEFAULT: "var(--surface)",
          elevated: "var(--surface-elevated)",
          muted: "var(--surface-muted)",
        },
        border: "var(--border)",
        ink: {
          DEFAULT: "var(--ink)",
          soft: "var(--ink-soft)",
          muted: "var(--muted)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          hover: "var(--secondary-hover)",
          foreground: "var(--secondary-foreground)",
        },
        accent: "var(--accent)",
        success: "var(--success)",
        warning: "var(--warning)",
        destructive: "var(--destructive)",

        // Named organic neo-brutalist palette tokens
        signal: "#FF5722",
        electric: "#2457FF",
        paper: "#F3EEDF",
        obsidian: "#11110F",
        beige: "#E6DCC5",
        sage: "#D8E0D2",
        mist: "#B8C9D9",
        lavender: "#D9C6E5",
        clay: "#F0B7A4",
        ochre: "#E6C96C",
        techgreen: "#A9C6B0",
        concrete: "#D7D4CC",
        carbon: "#090A09",
        graphite: "#202321",
        forestink: "#343B36",
        navy: "#303D5B",
      },
      fontFamily: {
        display: ['"Space Grotesk"', "sans-serif"],
        sans: ['"Inter"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        brutal: "4px 4px 0px var(--ink)",
        "brutal-lg": "7px 7px 0px var(--ink)",
        "brutal-sm": "2px 2px 0px var(--ink)",
        "brutal-orange": "5px 5px 0px var(--primary)",
        "brutal-blue": "5px 5px 0px var(--secondary)",
      },
    },
  },
  plugins: [],
};

export default config;
