/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette: dark pitch + electric green
        pitch: "#0a0f0a",
        "pitch-mid": "#111811",
        "pitch-light": "#1a241a",
        volt: "#b9ff4b",
        "volt-dim": "#8acc2a",
        danger: "#ff4b4b",
        card: "#141f14",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
