import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"]
      },
      boxShadow: {
        bloom: "0 0 38px rgba(244, 203, 172, .34), 0 0 92px rgba(184, 118, 255, .16)"
      },
      keyframes: {
        shimmer: {
          "0%, 100%": { opacity: ".42", transform: "translate3d(-1%, 0, 0)" },
          "50%": { opacity: ".72", transform: "translate3d(1%, -1%, 0)" }
        },
        drift: {
          "0%": { transform: "translate3d(0, 0, 0) rotate(0deg)" },
          "50%": { transform: "translate3d(18px, -22px, 0) rotate(7deg)" },
          "100%": { transform: "translate3d(0, 0, 0) rotate(0deg)" }
        }
      },
      animation: {
        shimmer: "shimmer 8s ease-in-out infinite",
        drift: "drift 10s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
