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
        navy: "#123B2D",
        amber: "#E56835",
        "page-bg": "#F2EAD7",
        surface: "#FAF7EE",
        "grey-text": "#77745E",
        divider: "#DED6C4",
        "inactive-nav": "#77745E",
        "green-dot": "#1F6E52",
        ink: "#123B2D",
        sage: "#DCE3D4",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
