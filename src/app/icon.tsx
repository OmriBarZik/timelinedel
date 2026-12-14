import { ImageResponse } from "next/og";
import { TimelineSvg } from "@/hub/brand/TimelineSvg";

// Favicon for the home page. Each game's pages have their own (src/app/[lang]/<game>/icon.tsx).

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<TimelineSvg size={size.width} />, size);
}
