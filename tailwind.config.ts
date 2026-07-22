import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          base: "#F7F4EF",
          elevated: "#FFFFFF",
          sidebar: "#1E1B18",
          card: "#FFFFFF",
          hover: "#F0ECE5",
          active: "#E8E2D9",
        },
        amber: {
          50: "#FDF6EE",
          100: "#F9E8D0",
          200: "#F2D09E",
          300: "#E8B46E",
          400: "#D99446",
          500: "#C9732C",
          600: "#A85D22",
          700: "#8A4A1C",
          800: "#6E3A17",
          900: "#542C13",
        },
        teal: {
          50: "#EEF6F6",
          100: "#D0E8E8",
          200: "#A8D4D4",
          300: "#7ABCBC",
          400: "#4A9E9E",
          500: "#0A6E6E",
          600: "#085858",
          700: "#064545",
          800: "#053535",
          900: "#032828",
        },
        success: { DEFAULT: "#3A7A5A", bg: "#EEF6F1" },
        warning: { DEFAULT: "#B8862A", bg: "#FDF6EE" },
        error: { DEFAULT: "#B84A3A", bg: "#FDF0EE" },
        border: { light: "#E5E0D6", DEFAULT: "#D5CFC5", strong: "#B5AFA5" },
        text: {
          primary: "#1C1816",
          secondary: "#6B6560",
          tertiary: "#9C9590",
          inverse: "#F7F4EF",
          sidebar: "#A09A95",
          "sidebar-active": "#F7F4EF",
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['SF Mono', 'Cascadia Code', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      spacing: {
        '1': '4px', '2': '8px', '3': '12px', '4': '16px',
        '5': '20px', '6': '24px', '8': '32px', '9': '36px',
        '12': '48px', '16': '64px',
      },
      borderRadius: {
        sm: '6px', md: '8px', lg: '12px', xl: '16px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(28,24,22,0.06)',
        md: '0 4px 12px rgba(28,24,22,0.08)',
        lg: '0 8px 32px rgba(28,24,22,0.12)',
        xl: '0 16px 48px rgba(28,24,22,0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
