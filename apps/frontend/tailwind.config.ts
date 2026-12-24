import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },
    extend: {
      colors: {
        // 2.1 Primitive Palette
        paper: {
          DEFAULT: "var(--paper, #E9E2D0)",
          base: "var(--paper, #E9E2D0)",
          dark: "var(--paper-dark, #DCD1B4)",
          card: "var(--paper-card, #F1EBDC)",
          line: "var(--paper-line, #C9BC9C)",
        },
        ink: {
          DEFAULT: "var(--ink, #262A22)",
          base: "var(--ink, #262A22)",
          soft: "var(--ink-soft, #565B4C)",
          muted: "var(--ink-muted, #828876)",
        },
        oxblood: {
          DEFAULT: "var(--oxblood, #A6362A)",
          base: "var(--oxblood, #A6362A)",
          dark: "var(--oxblood-dark, #832A20)",
          hover: "var(--oxblood-hover, #832A20)",
        },
        moss: {
          DEFAULT: "var(--moss, #4E6449)",
          base: "var(--moss, #4E6449)",
          dark: "var(--moss-dark, #3B4E37)",
          hover: "var(--moss-hover, #3B4E37)",
        },
        brass: {
          DEFAULT: "var(--brass, #93732E)",
          base: "var(--brass, #93732E)",
          dark: "var(--brass-dark, #7A5E25)",
        },
        // Semantic status fills
        status: {
          transit: "rgba(147, 115, 46, 0.08)",
          pickup: "rgba(166, 54, 42, 0.06)",
          verified: "rgba(78, 100, 73, 0.08)",
        },
      },
      // 2.2 Spacing Tokens (4px base unit)
      spacing: {
        1: "4px",
        2: "8px",
        3: "12px",
        4: "16px",
        5: "20px",
        6: "24px",
        8: "32px",
        10: "40px",
        12: "48px",
        16: "64px",
        20: "80px",
        24: "96px",
        "hero-top": "88px",
        "hero-bottom": "110px",
      },
      // 3. Typography Families
      fontFamily: {
        display: ["var(--font-fraunces)", "Fraunces", "Georgia", "serif"],
        body: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-courier-prime)", "Courier Prime", "Courier New", "monospace"],
      },
      // 3.2 Typography Scale & Hierarchy
      fontSize: {
        "hero-h1": ["clamp(2.375rem, 4.4vw, 3.75rem)", { lineHeight: "1.05", letterSpacing: "-0.01em" }],
        "section-h2": ["clamp(1.75rem, 3vw, 2.5rem)", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "subhead-h3": ["clamp(1.25rem, 2vw, 1.5rem)", { lineHeight: "1.20" }],
        "card-h4": ["1.125rem", { lineHeight: "1.25" }],
        "body-lead": ["1.125rem", { lineHeight: "1.5" }],
        "body-reg": ["1rem", { lineHeight: "1.5" }],
        "body-sm": ["0.875rem", { lineHeight: "1.45" }],
        eyebrow: ["0.75rem", { lineHeight: "1.0", letterSpacing: "0.14em" }],
        metadata: ["0.75rem", { lineHeight: "1.2", letterSpacing: "0.06em" }],
        stat: ["clamp(2.375rem, 4vw, 2.75rem)", { lineHeight: "1.0" }],
      },
      letterSpacing: {
        eyebrow: "0.14em",
        metadata: "0.06em",
        display: "-0.01em",
      },
      // 4.3 Corner Radii Scale
      borderRadius: {
        DEFAULT: "3px",
        sm: "2px", // Marginalia notes, stamp badges
        md: "3px", // Action buttons, input fields, attribute tags
        lg: "6px", // Cards, containers, modals, passport sheets
        pill: "20px", // Status pills, filter tags, condition badges
      },
      // 4.3 Ink-Tinted Shadows (Never pure black)
      boxShadow: {
        tactile: "0 20px 42px rgba(38, 42, 34, 0.17)",
        card: "0 4px 16px rgba(38, 42, 34, 0.08)",
        dropdown: "0 8px 24px rgba(38, 42, 34, 0.12)",
        modal: "0 24px 48px rgba(38, 42, 34, 0.22)",
        oxblood: "0 4px 14px rgba(166, 54, 42, 0.35)",
        spine: "inset 6px 0 10px rgba(38, 42, 34, 0.4)",
      },
      // 4.4 Z-Index & Layering
      zIndex: {
        base: "0",
        raised: "10",
        dropdown: "20",
        sticky: "30",
        overlay: "40",
        modal: "50",
        notification: "60",
      },
      // 4.5 Motion Tokens
      transitionDuration: {
        fast: "120ms",
        standard: "200ms",
        slow: "350ms",
      },
      // 4.1 Max Container
      maxWidth: {
        container: "1180px",
      },
      minHeight: {
        touch: "44px",
      },
      minWidth: {
        touch: "44px",
      },
    },
  },
  plugins: [],
};

export default config;
