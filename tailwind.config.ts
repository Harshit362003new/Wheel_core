import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        core: {
          bg0: "#070A10",
          bg1: "#060912",
          card: "rgba(25,25,28,0.90)",
          border: "rgba(255,255,255,0.08)",
          text: "rgba(255,255,255,0.92)",
          muted: "rgba(255,255,255,0.62)",
          orange: "#FF6A00",
          orangeSoft: "rgba(255,106,0,0.18)",
        },
      },
      borderRadius: {
        xl2: "28px",
        xl3: "32px",
        xl4: "36px",
      },
      boxShadow: {
        card:
          "0 18px 60px rgba(0,0,0,0.55)",
        glow:
          "0 18px 42px rgba(255,106,0,0.18)",
        glowHover:
          "0 22px 58px rgba(255,106,0,0.26)",
      },
      backdropBlur: {
        card: "14px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
} satisfies Config;

