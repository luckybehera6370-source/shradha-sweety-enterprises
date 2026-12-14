/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#123A70",
        aqua: "#1976D2",
        mint: "#20A675",
        ink: "#172033",
        mist: "#F4F8FC"
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui"] }
    }
  },
  plugins: []
};

