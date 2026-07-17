import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { plant: "#6FB34F" }, boxShadow: { soft: "0 12px 40px rgba(17,17,17,.08)" } } },
  plugins: []
} satisfies Config;
