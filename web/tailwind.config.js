/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3b82f6",
          600: "#2563eb",
          DEFAULT: "#1E3A8A",
          hover: "#1E40AF",
        },
        accent: {
          DEFAULT: "#F59E0B",
          hover: "#D97706",
        },
        success: "#16A34A",
        danger: "#DC2626",
        warning: "#EA580C",
        surface: "#F8FAFC",
        text: "#0F172A",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        urdu: ["var(--font-urdu)", "serif"],
      },
      borderRadius: {
        xl: "0.875rem",
      },
    },
  },
  plugins: [],
}
