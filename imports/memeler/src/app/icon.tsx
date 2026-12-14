import { ImageResponse } from "next/og";
import { GrinSvg } from "@/components/brand/GrinSvg";

// Favicon: the same meme grin as the link preview image.

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<GrinSvg size={size.width} />, size);
}
