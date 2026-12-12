"use client";

import { useSyncExternalStore } from "react";
import { getMeme } from "@/lib/catalog/memes";
import { openMemeId, subscribeMemeDetails } from "@/lib/display/memeDetails";

/** The meme whose details are open, if any. */
export function useOpenMeme() {
  const id = useSyncExternalStore(subscribeMemeDetails, openMemeId, () => null);
  return getMeme(id ?? undefined);
}
