"use client";

import { useEffect } from "react";
import type { Meme } from "@/games/memeler/lib/catalog/memes";

/** Starts loading a picture ahead of time, so the next meme shows at once. */
export function usePreloadPicture(meme: Meme | null | undefined) {
  const src = meme?.picture;
  useEffect(() => {
    if (!src) {
      return;
    }
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.src = src;
  }, [src]);
}
