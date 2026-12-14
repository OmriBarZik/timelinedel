import { ImageResponse } from "next/og";
import { GrinSvg } from "@/games/memeler/components/brand/GrinSvg";
import { PALETTE } from "@/games/memeler/lib/display/palette";
import { localeParams } from "@/shared/i18n/config";

// Link preview image: Memeler's meme grin, as on the home page's sleeves. Text-free apart from the Latin wordmark, so one design works
// for both languages (the bundled og font has no Hebrew glyphs).

export const alt = "Memeler";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return localeParams();
}

const GRIN = 440;

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 72,
        background: `radial-gradient(900px 500px at 50% -120px, ${PALETTE.glow} 0%, ${PALETTE.page} 70%)`,
        color: PALETTE.ink,
      }}
    >
      <div
        style={{
          display: "flex",
          borderRadius: 9999,
          boxShadow: `0 30px 80px ${PALETTE.shadow}`,
        }}
      >
        <GrinSvg size={GRIN} />
      </div>
      <div style={{ display: "flex", fontSize: 120, fontWeight: 900, letterSpacing: -4 }}>
        Memeler
      </div>
    </div>,
    size,
  );
}
