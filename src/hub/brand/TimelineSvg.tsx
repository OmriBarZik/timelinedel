import { PALETTE } from "@/shared/display/palette";

/**
 * Timelinedel's mark: a line with three dots on it, one per game (Spindle's violet,
 * Filmdle's amber, Memeler's teal). Drawn as an SVG so next/og can render it.
 */
export function TimelineSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill={PALETTE.page} />
      <rect x="8" y="30" width="48" height="4" rx="2" fill={PALETTE.line} />
      <circle cx="16" cy="32" r="7" fill={PALETTE.violet} />
      <circle cx="32" cy="32" r="7" fill={PALETTE.amber} />
      <circle cx="48" cy="32" r="7" fill={PALETTE.teal} />
    </svg>
  );
}
