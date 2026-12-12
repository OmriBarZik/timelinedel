import { ImageResponse } from "next/og";
import { GrinSvg } from "@/components/brand/GrinSvg";
import { PALETTE } from "@/lib/display/palette";

// The home-screen icon on iPhones (and in the web app manifest): the grin on the page colour.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: PALETTE.page,
      }}
    >
      <GrinSvg size={140} />
    </div>,
    size,
  );
}
