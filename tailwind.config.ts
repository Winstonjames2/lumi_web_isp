import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101820",
        paper: "#f3f6fa",
        lumi: {
          red: "#ff3a3a",
          blue: "#d92222",
          green: "#188918",
          amber: "#e9730c",
          purple: "#6f2df3",
          pink: "#ff42a8",
          orange: "#ff5436",
        },
      },
      boxShadow: {
        soft: "0 12px 32px rgba(16, 24, 32, 0.09)",
        glow: "0 4px 20px rgba(255, 58, 58, 0.25)",
        "glow-lg": "0 8px 40px rgba(255, 58, 58, 0.3)",
        glass: "0 8px 32px rgba(16, 24, 32, 0.08), inset 0 1px 0 rgba(255,255,255,0.6)",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "fade-in-up": "fadeInUp 0.7s cubic-bezier(0.22,1,0.36,1) forwards",
        shimmer: "shimmerSlide 0.8s ease forwards",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "gradient-shift": "gradientShift 8s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmerSlide: {
          to: { transform: "translateX(100%)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255,58,58,0.5)" },
          "50%": { boxShadow: "0 0 0 6px rgba(255,58,58,0)" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
