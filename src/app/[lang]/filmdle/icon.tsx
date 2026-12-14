import { ImageResponse } from "next/og";
import { ReelSvg } from "@/games/filmdle/components/brand/ReelSvg";
import { localeParams } from "@/shared/i18n/config";

// Favicon for the game's pages: the same film reel as the link preview image.

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export function generateStaticParams() {
  return localeParams();
}

export default function Icon() {
  return new ImageResponse(<ReelSvg size={size.width} />, size);
}
