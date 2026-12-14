"use client";

import { useEffect, useState } from "react";
import { dayKey } from "@/games/memeler/lib/catalog/dates";
import type { Meme } from "@/games/memeler/lib/catalog/memes";
import { createLiveSlot } from "@/games/memeler/lib/line/liveSlot";
import type { SaveData } from "@/games/memeler/lib/save/saveData";
import { type GameOpenEvent, track } from "@/games/memeler/lib/services/analytics";
import { useSave } from "./useSave";

/**
 * A result animation on the picture just placed (`meme`): it glows, then "next" and
 * "last" fly it off the screen, and "flash" only glows.
 */
export type PictureSwap = { correct: boolean; kind: "next" | "last" | "flash"; meme: Meme };

/** Whether a meme's picture has loaded, or failed to: either way it has been "seen". */
export type PictureSeen = { id: string; failed: boolean } | null;

/**
 * What both game screens start from: today's save, the state of the picture and the
 * line. `prepare` sets up today in the save; `opened` says how the game looked when
 * the screen opened, which is reported once.
 */
export function useGameScreen(
  prepare: (data: SaveData, day: string) => SaveData,
  opened: (data: SaveData, day: string) => GameOpenEvent,
) {
  const [day] = useState(dayKey);
  const [data, update] = useSave((d) => prepare(d, day));
  const [slot, setSlot] = useState<number | null>(null);
  // The gap under the picture mid-swipe, shared by the line and the place button.
  const [live] = useState(createLiveSlot);
  // The picture's result animation; nothing can be placed until it ends.
  const [swap, setSwap] = useState<PictureSwap | null>(null);
  const [seen, setSeen] = useState<PictureSeen>(null);

  const [openEvent] = useState(() => opened(data, day));
  useEffect(() => track("game_open", openEvent), [openEvent]);

  return { day, data, update, slot, setSlot, live, swap, setSwap, seen, setSeen };
}
