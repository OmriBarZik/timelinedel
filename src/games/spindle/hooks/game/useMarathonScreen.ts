"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import {
  newFreeSeed,
  parseChallenge,
  parseGenre,
  startChallenge,
  startGenre,
} from "@/games/spindle/lib/games/marathonFree";
import { ensureMarathonDay, marathonOpenEvent } from "@/games/spindle/lib/games/marathonState";
import type { SaveData } from "@/games/spindle/lib/save/saveData";
import { track } from "@/games/spindle/lib/services/analytics";
import { useGameScreen } from "./useGameScreen";

/**
 * Today's run, a friend's run when the page was opened from their challenge link, and a genre
 * run when it was opened from one of the home page's genres.
 */
function prepare(data: SaveData, day: string, search: string): SaveData {
  const today = ensureMarathonDay(data, day);
  return startGenre(
    startChallenge(today, day, parseChallenge(search)),
    day,
    parseGenre(search),
    newFreeSeed(),
  );
}

/** The Marathon screen's start: `useGameScreen`, plus opening a challenge or genre link. */
export function useMarathonScreen() {
  // The link's query comes from Next, not from the address bar: when a home page link opens
  // the screen (a client-side navigation), the screen renders before Next updates the
  // address, so `window.location` still shows the home page and the genre was lost.
  // Outside Next's router (component tests) there are no search params: read the address.
  // Next's types leave out that null.
  const params = useSearchParams() as URLSearchParams | null;
  const search = params ? params.toString() : window.location.search;
  const screen = useGameScreen((data, day) => prepare(data, day, search), marathonOpenEvent);
  // The run has started (or was already going): report the link, and drop it from the
  // address, so a reload after "Play again" doesn't bring it back. Next may not have put the
  // link in the address yet; then there's nothing to drop.
  useEffect(() => {
    const genre = parseGenre(search);
    if (parseChallenge(search)) {
      track("challenge_open", { mode: "marathon" });
    } else if (genre) {
      track("genre_open", { genre });
    } else {
      return;
    }
    const { search: address, pathname } = window.location;
    if (parseChallenge(address) || parseGenre(address)) {
      window.history.replaceState(window.history.state, "", pathname);
    }
  }, [search]);
  return screen;
}
