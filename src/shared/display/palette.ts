// The raw colours that code outside CSS needs: the browser's theme colour and the home page's
// favicon and link preview image (drawn by next/og, which can't read CSS variables).
// They mirror `--palette-*` in src/shared/styles/tokens.css: change both together.
// Each game's lib/display/palette.ts holds its own. These are the only TypeScript files
// allowed colour literals (`timelinedel/no-raw-style`).

export const PALETTE = {
  white: "#fff",
  page: "#0b0b10",
  pageLight: "#f7f7fb",
  ink: "#f4f4f5",
  muted: "#a1a1aa",
  glow: "#2a1846",
  violet: "#8b5cf6",
  amber: "#f59e0b",
  teal: "#2dd4bf",
  line: "#2e2e3a",
} as const;
