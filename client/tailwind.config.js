/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#070b12",
        panel: "#0c1320",
        panel2: "#101a2b",
        edge: "#1c2b42",
        phosphor: {
          DEFAULT: "#33ff99",
          dim: "#1fae6e",
          bright: "#7dffc4",
        },
        amber: {
          DEFAULT: "#ffb454",
          dim: "#a9743a",
        },
        danger: "#ff5c5c",
        sky: "#4cc3ff",
        violet: "#b18cff",
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "'Fira Code'", "Consolas", "monospace"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(51,255,153,0.25)",
        "glow-sm": "0 0 10px rgba(51,255,153,0.35)",
        "glow-danger": "0 0 20px rgba(255,92,92,0.25)",
        "glow-amber": "0 0 20px rgba(255,180,84,0.25)",
      },
      keyframes: {
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        flicker: {
          "0%": { opacity: "0.97" },
          "5%": { opacity: "0.92" },
          "10%": { opacity: "0.99" },
          "20%": { opacity: "0.94" },
          "35%": { opacity: "0.98" },
          "50%": { opacity: "0.9" },
          "70%": { opacity: "1" },
          "100%": { opacity: "0.97" },
        },
        pulseglow: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
        scanline: {
          "0%": { top: "0%" },
          "100%": { top: "100%" },
        },
        fadeup: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        typingbar: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-2px)" },
        },
      },
      animation: {
        blink: "blink 1.1s step-end infinite",
        flicker: "flicker 6s infinite",
        pulseglow: "pulseglow 2.4s ease-in-out infinite",
        scanline: "scanline 9s linear infinite",
        fadeup: "fadeup 0.35s ease-out both",
        typingbar: "typingbar 0.9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
