import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#16321B",
        paper: "#F5FAF5",
        coral: {
          50: "#FFF0F2",
          100: "#FFDCE1",
          500: "#F7435E",
          600: "#DA040C",
        },
        charcoal: "#3B2A20",
        brand: {
          50: "#EDFFED",
          100: "#DDF5DE",
          200: "#CDE4CF",
          300: "#A1C7A5",
          400: "#77AC7C",
          500: "#34883D",
          600: "#176624",
          700: "#075B13",
          800: "#064D10",
          900: "#064510",
          950: "#04310A",
        },
        highlight: "#75D482",
      },
      boxShadow: {
        card: "0 18px 50px rgba(7, 69, 16, 0.08)",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
