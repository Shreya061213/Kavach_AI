/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#05070F",
        panel: "#0B1221",
        cyanGlow: "#00E5FF",
        violetGlow: "#8A5CFF",
        dangerGlow: "#FF4478"
      },
      boxShadow: {
        glowCyan: "0 0 24px rgba(0, 229, 255, 0.4)",
        glowViolet: "0 0 28px rgba(138, 92, 255, 0.35)"
      }
    }
  },
  plugins: []
};
