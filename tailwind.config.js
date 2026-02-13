/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f7ff",
          100: "#e0efff",
          200: "#bfddff",
          300: "#8ec2ff",
          400: "#58a0ff",
          500: "#2f7fff",
          600: "#1f63e6",
          700: "#184dc0",
          800: "#163f99",
          900: "#142f73"
        }
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)"
      },
      borderRadius: {
        xl: "0.9rem"
      }
    }
  },
  plugins: []
};
