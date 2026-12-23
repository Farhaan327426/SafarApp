/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        safar: {
          dark: "#234b4c",
          darker: "#1a3839",
          terracotta: "#a94f27",   // 5.48:1 with white, 5.04:1 on sand
          sage: "#4a6d65",         // 5.73:1 with white, 5.27:1 on sand
          moss: "#74a181",         // decoration only (2.9:1 with white)
          sand: "#f5f6f1",
          card: "#fbfcf8",
          sidebar: "#eaf0e9",
          border: "#dce5dc",       // subtle decorative dividers only
          borderStrong: "#748a80"  // >= 3.4:1 for inputs & selectable cards
        }
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "'Segoe UI'", "Roboto", "sans-serif"],
        urdu: ["'Noto Nastaliq Urdu'", "serif"]
      }
    },
  },
  plugins: [],
}
