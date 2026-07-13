import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        mantequilla: {
          gold: "var(--mantequilla-gold)",
          'gold-light': "var(--mantequilla-gold-light)",
          'gold-dark': "var(--mantequilla-gold-dark)",
        },
        hive: {
          red: "var(--hive-red)",
        },
      },
      backgroundImage: {
        'butter-gradient': 'linear-gradient(135deg, var(--mantequilla-gold-light) 0%, var(--mantequilla-gold-dark) 100%)',
      },
    },
  },
  plugins: [],
};
export default config;
