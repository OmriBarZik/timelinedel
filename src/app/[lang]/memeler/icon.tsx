import { ImageResponse } from "next/og";
import { GrinSvg } from "@/games/memeler/components/brand/GrinSvg";
import { localeParams } from "@/shared/i18n/config";

// Favicon for the game's pages: the same meme grin as the link preview image.

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export function generateStaticParams() {
  return localeParams();
}

export default function Icon() {
  return new ImageResponse(<GrinSvg size={size.width} />, size);
}
