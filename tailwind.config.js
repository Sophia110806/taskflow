/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./context/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      colors: {
        cream: {
          50: "#fdfcf8",
          100: "#f9f6ee",
          200: "#f2edd9",
          300: "#e8e0c8",
        },
        ink: {
          DEFAULT: "#1a1714",
          soft: "#3d3830",
          muted: "#7a7165",
          faint: "#b5aca0",
        },
        sage: {
          DEFAULT: "#4a7c59",
          light: "#6fa882",
          dark: "#2e5238",
          bg: "#eef4f0",
        },
        rust: {
          DEFAULT: "#b85c38",
          light: "#d4795a",
          bg: "#fdf0eb",
        },
        amber: {
          DEFAULT: "#c8922a",
          bg: "#fdf6e8",
        },
      },
      boxShadow: {
        card: "0 1px 3px rgba(26,23,20,0.08), 0 4px 16px rgba(26,23,20,0.06)",
        "card-hover": "0 2px 6px rgba(26,23,20,0.1), 0 8px 24px rgba(26,23,20,0.1)",
        inner: "inset 0 1px 3px rgba(26,23,20,0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease forwards",
        "slide-up": "slideUp 0.3s ease forwards",
        "spin-slow": "spin 2s linear infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: "translateY(8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
