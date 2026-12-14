"use client";

import type { ReactNode } from "react";
import { DailyFeedback } from "@/games/filmdle/components/daily/DailyFeedback";
import { DailyFeedbackBox } from "@/games/filmdle/components/daily/DailyFeedbackBox";
import { DailyHeader } from "@/games/filmdle/components/daily/DailyHeader";
import { DailyResult } from "@/games/filmdle/components/daily/DailyResult";
import { FilmDetails } from "@/games/filmdle/components/film/FilmDetails";
import { Announce } from "@/games/filmdle/components/game/Announce";
import { KeyHints } from "@/games/filmdle/components/game/KeyHints";
import { PlaceButton } from "@/games/filmdle/components/game/PlaceButton";
import { ScreenMain } from "@/games/filmdle/components/game/ScreenMain";
import { Poster } from "@/games/filmdle/components/poster/Poster";
import { SwipeLine } from "@/games/filmdle/components/swipe/SwipeLine";
import { useGameScreen } from "@/games/filmdle/hooks/game/useGameScreen";
import { useI18n } from "@/games/filmdle/i18n/I18nProvider";
import type { Messages } from "@/games/filmdle/i18n/messages";
import {
  ensureDailyDay,
  placeDailyFilm,
  dailyLineItems,
  dailyOpenEvent,
  dailyView,
} from "@/games/filmdle/lib/games/dailyState";
import { isSlotCorrect, recordSlot } from "@/games/filmdle/lib/line/timeline";
import { track } from "@/games/filmdle/lib/services/analytics";

function dailyScoreText(t: Messages, hits: number, total: number) {
  return hits === total ? t.daily.perfect : t.daily.score(hits, total);
}

/**
 * Daily Five: start from a single year, then place five film posters one at a time.
 */
export function DailyGame() {
  const { t } = useI18n();
  const { day, data, update, slot, setSlot, live, swap, setSwap, seen, setSeen } = useGameScreen(
    ensureDailyDay,
    dailyOpenEvent,
  );
  // `ensureDailyDay` always prepares today, so this is only a type guard.
  const state = data.daily.days[day];
  if (!state) {
    return null;
  }

  const { done, line, turn, total, current, next, last, lastCorrect, hits, lastAt } =
    dailyView(state);
  const feedback = last && !done ? <DailyFeedback film={last} correct={lastCorrect} /> : null;
  const score = dailyScoreText(t, hits, total);
  const items = dailyLineItems(line);
  // While the poster glows, the line holds still with the film just placed beside it,
  // so the player sees where it landed.
  const placing = !done || Boolean(swap);
  const at = recordSlot(Boolean(swap), lastAt, slot, line.length);

  const place = (where: number) => {
    if (!current || swap) {
      return;
    }
    const correct = isSlotCorrect(line, where, current.year);
    const lastFilm = turn + 1 === total;
    setSwap({ correct, kind: lastFilm ? "last" : "next", film: current });
    track("film_place", { mode: "daily_five", turn: turn + 1, correct });
    if (lastFilm) {
      const final = hits + (correct ? 1 : 0);
      track("game_complete", {
        mode: "daily_five",
        score: final,
        total,
        perfect: final === total,
      });
    }
    update((d) => placeDailyFilm(d, day, where));
    setSlot(null);
  };

  const swipeLine = (poster?: ReactNode) => (
    <SwipeLine
      items={items}
      slot={placing ? at : null}
      onSlot={setSlot}
      focus={Math.max(0, lastAt)}
      poster={poster}
      live={live}
      reveal={Boolean(swap)}
    />
  );

  return (
    <ScreenMain game="daily">
      <DailyHeader state={state} />

      <Announce>{done ? score : feedback}</Announce>
      <DailyFeedbackBox correct={lastCorrect} filmId={last?.id}>
        {feedback}
      </DailyFeedbackBox>

      {!done || swap ? (
        <Poster
          film={current}
          next={next}
          seen={seen}
          onSeen={setSeen}
          label={done ? undefined : t.daily.deckLabel(turn + 1, total)}
          swap={swap}
          onSwapEnd={() => setSwap(null)}
          onZoom={() => track("poster_zoom", { mode: "daily_five", turn: turn + 1 })}
          around={swipeLine}
        />
      ) : (
        swipeLine()
      )}

      {done ? (
        <DailyResult state={state} stats={data.daily.stats} score={score} />
      ) : (
        <>
          <PlaceButton
            live={live}
            cards={line}
            slot={at}
            disabled={Boolean(swap)}
            seen={seen?.id === current?.id}
            onPlace={place}
          />
          <KeyHints />
        </>
      )}
      <FilmDetails />
    </ScreenMain>
  );
}
