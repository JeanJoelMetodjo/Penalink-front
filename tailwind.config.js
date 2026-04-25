
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
    "./src/hooks/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:  ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      keyframes: {
        swingLeft: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(6px)" },
        },
        swingRight: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-6px)" },
        },
      },
      animation: {
        swingLeft:  "swingLeft 1.5s ease-in-out infinite",
        swingRight: "swingRight 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};