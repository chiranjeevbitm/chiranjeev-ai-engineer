/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Light mode defaults (Tailwind compiles these)
        primary: "rgb(var(--c-primary) / <alpha-value>)",
        "on-primary": "#ffffff",
        "primary-container": "#e0f2fe",
        "on-primary-container": "#0c4a6e",
        secondary: "rgb(var(--c-secondary) / <alpha-value>)",
        "on-secondary": "#ffffff",
        tertiary: "#8b5cf6",
        surface: "#f1f5f9",
        "on-surface": "rgb(var(--c-on-surface) / <alpha-value>)",
        "on-surface-variant": "rgb(var(--c-on-surface-variant) / <alpha-value>)",
        background: "#f8fafc",
        "on-background": "#0f172a",
        "surface-variant": "#e2e8f0",
        outline: "#94a3b8",
        "outline-variant": "#cbd5e1",
        error: "#ef4444",
        "on-error": "#ffffff",
        "error-container": "#fee2e2",
        "on-error-container": "#450a0a",
        "inverse-surface": "#1e293b",
        "inverse-on-surface": "#f8fafc",
        "inverse-primary": "#7dd3fc",
      },
      borderRadius: {
        DEFAULT: "0.75rem",
        lg: "1rem",
        xl: "1.25rem",
        full: "9999px",
      },
      spacing: {
        "container-max": "1280px",
        "stack-lg": "32px",
        "stack-sm": "8px",
        "margin-desktop": "64px",
        "margin-mobile": "20px",
        gutter: "24px",
        "stack-md": "16px",
      },
      fontFamily: {
        "body-md": ["Inter", "sans-serif"],
        code: ["JetBrains Mono", "monospace"],
        "code-sm": ["Inter", "sans-serif"],
        "headline-lg": ["Inter", "sans-serif"],
        "headline-lg-mobile": ["Inter", "sans-serif"],
        "label-caps": ["Inter", "sans-serif"],
        "headline-xl": ["Inter", "sans-serif"],
      },
      fontSize: {
        "body-md": ["clamp(0.875rem, 2vw, 1rem)", { lineHeight: "1.5", fontWeight: "400" }],
        "code-sm": ["clamp(0.75rem, 1.5vw, 0.875rem)", { lineHeight: "1.4", fontWeight: "450" }],
        "headline-lg": [
          "clamp(1.35rem, 3.5vw, 2rem)",
          { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "headline-lg-mobile": ["clamp(1.25rem, 4vw, 1.75rem)", { lineHeight: "1.25", fontWeight: "600" }],
        "label-caps": [
          "0.8125rem",
          { lineHeight: "1.4", letterSpacing: "0", fontWeight: "600" },
        ],
        "headline-xl": [
          "clamp(1.75rem, 4.5vw, 3rem)",
          { lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};