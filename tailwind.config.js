/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a0f",
          elev: "#13131a",
          card: "#1c1c26",
          hover: "#252533",
        },
        ink: {
          DEFAULT: "#f5f5f7",
          dim: "#a8a8b3",
          muted: "#6b6b78",
        },
        brand: {
          50: "#fff1f2",
          100: "#ffe1e3",
          200: "#ffc8cc",
          300: "#ff9ba3",
          400: "#ff626f",
          500: "#e50914",
          600: "#c4070f",
          700: "#a3060d",
          800: "#7a040a",
          900: "#520307",
        },
        accent: {
          gold: "#f5c518",
          violet: "#7c3aed",
          cyan: "#06b6d4",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "Bebas Neue",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(229, 9, 20, 0.5)",
        card: "0 8px 32px rgba(0, 0, 0, 0.5)",
        hover:
          "0 20px 60px -10px rgba(0, 0, 0, 0.8), 0 0 0 2px rgba(255,255,255,0.08)",
      },
      backgroundImage: {
        "hero-fade":
          "linear-gradient(180deg, rgba(10,10,15,0) 0%, rgba(10,10,15,0.4) 60%, rgba(10,10,15,1) 100%)",
        "hero-side":
          "linear-gradient(90deg, rgba(10,10,15,1) 0%, rgba(10,10,15,0.6) 40%, rgba(10,10,15,0) 80%)",
        "card-fade":
          "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.95) 100%)",
        "grain":
          "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "fade-up": "fadeUp 0.6s cubic-bezier(.22,.61,.36,1)",
        "scale-in": "scaleIn 0.3s cubic-bezier(.22,.61,.36,1)",
        shimmer: "shimmer 2s linear infinite",
        "ken-burns": "kenBurns 20s ease-in-out infinite alternate",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: 0, transform: "scale(0.95)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
        kenBurns: {
          "0%": { transform: "scale(1) translate(0, 0)" },
          "100%": { transform: "scale(1.1) translate(-2%, -1%)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 0.6 },
          "50%": { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
