import { PALETTE } from "@/games/memeler/lib/display/palette";

/**
 * Memeler's mark: the grin that spins on the home page's Daily Five sleeve, drawn the same
 * way as `.grin` (a dark face with a violet rim and smile, its eyes showing the sleeve's
 * violet). Plain SVG so `next/og` can draw it for the link preview image and the icons.
 */
export function GrinSvg({ size }: { size: number }) {
  const s = size;
  const c = s / 2;
  // The smile: the lower half of a ring around the middle (22%–30% of the size, as in CSS).
  const r = s * 0.26;
  const w = s * 0.08;
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} xmlns="http://www.w3.org/2000/svg">
      <circle cx={c} cy={c} r={c} fill={PALETTE.label} />
      <circle cx={c} cy={c} r={c * 0.94} fill={PALETTE.vinyl} />
      <circle cx={s * 0.34} cy={s * 0.36} r={s * 0.09} fill={PALETTE.sleeve} />
      <circle cx={s * 0.66} cy={s * 0.36} r={s * 0.09} fill={PALETTE.sleeve} />
      <path
        d={`M ${c - r} ${s * 0.52} A ${r} ${r} 0 0 0 ${c + r} ${s * 0.52}`}
        fill="none"
        stroke={PALETTE.label}
        strokeWidth={w}
        strokeLinecap="round"
      />
    </svg>
  );
}
