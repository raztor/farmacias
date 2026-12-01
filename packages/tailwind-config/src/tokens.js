// @ts-check
/**
 * Design tokens of the design system.
 *
 * Plain JavaScript ES module on purpose: Tailwind's config loader, Metro/NativeWind, Next.js
 * and Vite load it as-is, without a TypeScript step. Types live in `tokens.types.ts`
 * (checked here through `@satisfies`) and are exposed to TS consumers by `tokens.d.ts`.
 *
 * Colors are static values (no CSS variables) so they behave the same on React Native and on
 * the web via react-native-web. Every semantic color has a light value (`DEFAULT`) and a dark
 * value (`dark`): use `bg-background dark:bg-background-dark`.
 *
 * Font sizes use `px` instead of `rem` because NativeWind resolves `rem` to 14px on native and
 * the browser to 16px; `px` keeps typography identical on every platform.
 */

/** @import { ColorTokens, FontSizeTokens, RadiusTokens } from "./tokens.types" */

export const colors = /** @satisfies {ColorTokens} */ ({
  // Community-pharmacy palette (pharmacy green/teal on a soft mint surface). Every pair the apps
  // draw is checked in `packages/ui/src/lib/contrast.test.ts` (WCAG 1.4.3 / 1.4.11).
  background: { DEFAULT: "#f4f8f6", dark: "#07130f" },
  foreground: { DEFAULT: "#0e1f1a", dark: "#e9f3ef" },
  card: { DEFAULT: "#ffffff", dark: "#0e1d19" },
  "card-foreground": { DEFAULT: "#0e1f1a", dark: "#e9f3ef" },
  muted: { DEFAULT: "#e7f0ec", dark: "#16291f" },
  "muted-foreground": { DEFAULT: "#4a5e57", dark: "#9db5ad" },
  primary: { DEFAULT: "#0b7065", dark: "#4fd1b5" },
  "primary-foreground": { DEFAULT: "#ffffff", dark: "#03231e" },
  secondary: { DEFAULT: "#e3eeea", dark: "#16291f" },
  "secondary-foreground": { DEFAULT: "#123029", dark: "#e9f3ef" },
  accent: { DEFAULT: "#ddf1ea", dark: "#123027" },
  "accent-foreground": { DEFAULT: "#0a4a41", dark: "#c4efe2" },
  destructive: { DEFAULT: "#c62828", dark: "#f87171" },
  "destructive-foreground": { DEFAULT: "#ffffff", dark: "#450a0a" },
  success: { DEFAULT: "#167a3a", dark: "#4ade80" },
  "success-foreground": { DEFAULT: "#ffffff", dark: "#052e16" },
  warning: { DEFAULT: "#a84d06", dark: "#fbbf24" },
  "warning-foreground": { DEFAULT: "#ffffff", dark: "#451a03" },
  border: { DEFAULT: "#d3e2dc", dark: "#1f3a32" },
  // Form field borders need 3:1 against the surface (T-09, WCAG 1.4.11).
  input: { DEFAULT: "#768c85", dark: "#6c8c83" },
  ring: { DEFAULT: "#0b7065", dark: "#4fd1b5" },
});

export const radius = /** @satisfies {RadiusTokens} */ ({
  none: "0px",
  sm: "6px",
  DEFAULT: "8px",
  md: "10px",
  lg: "14px",
  xl: "18px",
  "2xl": "24px",
  full: "9999px",
});

export const fontSize = /** @satisfies {FontSizeTokens} */ ({
  xs: ["12px", { lineHeight: "16px" }],
  sm: ["14px", { lineHeight: "20px" }],
  base: ["16px", { lineHeight: "24px" }],
  lg: ["18px", { lineHeight: "28px" }],
  xl: ["20px", { lineHeight: "28px" }],
  "2xl": ["24px", { lineHeight: "32px" }],
  "3xl": ["30px", { lineHeight: "36px" }],
  "4xl": ["36px", { lineHeight: "40px" }],
});
