/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    "./lib/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#D4F639",
        amber: "#D4F639",
        lime: "#D4F639",
        "lime-hover": "#C5E82E",
        "page-bg": "#0E1017",
        surface: "#181B24",
        "surface-elevated": "#202430",
        "grey-text": "#9499AB",
        divider: "#2A2E3D",
        "inactive-nav": "#7D8396",
        "green-dot": "#22C55E",
        ink: "#F4F6FA",
        sage: "#232836",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
