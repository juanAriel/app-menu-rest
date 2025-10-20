/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#FF914D",
        secondary: "#FFF1E6",
        accent: "#2F4858",
      },
    },
  },
  plugins: [],
};
