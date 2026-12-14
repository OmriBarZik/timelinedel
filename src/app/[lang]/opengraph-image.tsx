import { ImageResponse } from "next/og";
import { TimelineSvg } from "@/hub/brand/TimelineSvg";
import { PALETTE } from "@/shared/display/palette";
import { localeParams } from "@/shared/i18n/config";

// The home page's link preview: the Timelinedel mark and wordmark. Text-free apart from the
// Latin wordmark, so one design works for both languages (the og font has no Hebrew glyphs).
// Each game's pages have their own (src/app/[lang]/<game>/opengraph-image.tsx).

export const alt = "Timelinedel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return localeParams();
}

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
        background: `radial-gradient(900px 500px at 50% -120px, ${PALETTE.glow} 0%, ${PALETTE.page} 70%)`,
        color: PALETTE.ink,
      }}
    >
      <TimelineSvg size={240} />
      <div style={{ display: "flex", fontSize: 120, fontWeight: 900, letterSpacing: -4 }}>
        Timelinedel
      </div>
      <div style={{ display: "flex", fontSize: 40, color: PALETTE.muted }}>
        Spindle · Filmdle · Memeler
      </div>
    </div>,
    size,
  );
}
