"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Genre } from "@/games/spindle/lib/catalog/genres";
import {
  newFreeSeed,
  parseChallenge,
  startChallenge,
  startGenre,
} from "@/games/spindle/lib/games/marathonFree";
import { ensureMarathonDay, marathonOpenEvent } from "@/games/spindle/lib/games/marathonState";
import type { SaveData } from "@/games/spindle/lib/save/saveData";
import { track } from "@/games/spindle/lib/services/analytics";
import { useGameScreen } from "./useGameScreen";

/**
 * Today's run, a friend's run when the page was opened from their challenge link, and on a
 * genre's page, that genre's run.
 */
function prepare(data: SaveData, day: string, search: string, genre?: Genre): SaveData {
  const today = ensureMarathonDay(data, day);
  return startGenre(
    startChallenge(today, day, parseChallenge(search, genre)),
    day,
    genre,
    newFreeSeed(),
  );
}

/**
 * The Marathon screen's start, on the page of `genre` (none: the plain Marathon):
 * `useGameScreen`, plus opening a challenge link or the genre's run.
 */
export function useMarathonScreen(genre?: Genre) {
  // The link's query comes from Next, not from the address bar: after a client-side
  // navigation the screen renders before Next updates the address, so `window.location`
  // can still show the page before. Outside Next's router (component tests) there are no
  // search params: read the address. Next's types leave out that null.
  const params = useSearchParams() as URLSearchParams | null;
  const search = params ? params.toString() : window.location.search;
  const screen = useGameScreen((data, day) => prepare(data, day, search, genre), marathonOpenEvent);
  // How the page was opened, kept from the first render: clearing the address changes the
  // search params, and that mustn't count as opening it again.
  const [opened] = useState(() => ({ challenge: parseChallenge(search, genre), genre }));
  // The run has started (or was already going): report how it was opened, and drop a
  // challenge from the address, so a reload after "Play again" doesn't bring it back. The
  // genre stays: it's the page. Next may not have put the link in the address yet; then
  // there's nothing to drop.
  useEffect(() => {
    if (!opened.challenge) {
      if (opened.genre) {
        track("genre_open", { genre: opened.genre });
      }
      return;
    }
    track("challenge_open", { mode: "marathon" });
    const { search: address, pathname } = window.location;
    if (parseChallenge(address, opened.genre)) {
      window.history.replaceState(window.history.state, "", pathname);
    }
  }, [opened]);
  return screen;
}
