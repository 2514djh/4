/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F5F0",
        "paper-deep": "#EFEBE2",
        ink: "#20201C",
        "ink-soft": "#6B6A62",
        "ink-faint": "#A4A298",
        moss: { 50: "#EEF2ED", 300: "#8FAA8A", 600: "#3B5538", 700: "#2F4F3E" },
        line: "#E5E1D8",
      },
    },
  },
  plugins: [],
};
