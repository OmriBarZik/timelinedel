"use client";

import { CloseButton } from "@/games/memeler/components/meme/CloseButton";
import { Sheet } from "@/games/memeler/components/meme/Sheet";

/** A picture as big as the screen allows. */
export function PictureZoom({
  src,
  alt,
  open,
  onClose,
}: {
  src: string;
  alt: string;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} label={alt} className="sheet-zoom">
      <div className="relative">
        {/* Hot-linked from Know Your Meme's CDN, which serves its own sizes: next/image can't help. */}
        {/* oxlint-disable-next-line nextjs/no-img-element */}
        <img src={src} alt={alt} referrerPolicy="no-referrer" className="sheet-zoom-img" />
        <CloseButton onClose={onClose} className="absolute end-100 top-100" />
      </div>
    </Sheet>
  );
}
