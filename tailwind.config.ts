import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Playful Edutainment Palette (Duolingo-inspired + Nusantara Joy)
        cream: {
          50: "#FFFDF7",
          100: "#FFF8E7",
          200: "#FDEFD2",
        },
        navy: {
          900: "#1F2A44",
          800: "#2B3A5C",
          700: "#3D4F73",
          500: "#5C6F94",
        },
        joy: {
          red: "#FF4B4B",
          redDark: "#D93232",
          redLight: "#FFF0F0",
          green: "#58CC02",
          greenDark: "#46A302",
          greenLight: "#ECFBDC",
          yellow: "#FFC800",
          yellowDark: "#E0A800",
          yellowLight: "#FFF8D6",
          blue: "#1CB0F6",
          blueDark: "#148EC9",
          blueLight: "#E5F6FF",
          purple: "#CE82FF",
          purpleDark: "#A55EEA",
          purpleLight: "#F6EAFF",
          orange: "#FF9600",
          orangeDark: "#DD7C00",
          orangeLight: "#FFF2DF",
        },
        // Legacy tokens mapped to warmer, friendlier tones so other pages stay harmonious
        parchment: {
          50: "#FFFDF7",
          100: "#FFF8E7",
          200: "#FDEFD2",
          300: "#F6DFB0",
        },
        ink: {
          900: "#1F2A44",
          800: "#2B3A5C",
          700: "#425275",
          500: "#637394",
          400: "#8A99B8",
        },
        crimson: {
          900: "#C92A2A",
          800: "#FF4B4B",
          700: "#FF5E5E",
          600: "#FF7575",
          100: "#FFF0F0",
        },
        gold: {
          700: "#C78D00",
          600: "#E5A800",
          500: "#FFC800",
          200: "#FFE88A",
          100: "#FFF8D6",
        },
      },
      fontFamily: {
        display: ["var(--font-fredoka)", "var(--font-nunito)", "system-ui", "sans-serif"],
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
        serif: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        editorial: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
