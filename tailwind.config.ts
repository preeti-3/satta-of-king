import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#29211C",
        paper: "#FFF7ED",
        coral: {
          50: "#FFF0F2",
          100: "#FFDCE1",
          500: "#F7435E",
          600: "#DA040C",
        },
        charcoal: "#3B2A20",
        brand: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#C2410C",
          600: "#B53A0A",
          700: "#9A3412",
          800: "#7C2D12",
          900: "#63230E",
          950: "#431407",
        },
        highlight: "#FDBA74",
      },
      boxShadow: {
        card: "0 18px 50px rgba(124, 45, 18, 0.10)",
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
