"use client";

import type { ReactNode } from "react";
import { DailyFeedback } from "@/games/memeler/components/daily/DailyFeedback";
import { DailyFeedbackBox } from "@/games/memeler/components/daily/DailyFeedbackBox";
import { DailyHeader } from "@/games/memeler/components/daily/DailyHeader";
import { DailyResult } from "@/games/memeler/components/daily/DailyResult";
import { Announce } from "@/games/memeler/components/game/Announce";
import { KeyHints } from "@/games/memeler/components/game/KeyHints";
import { PlaceButton } from "@/games/memeler/components/game/PlaceButton";
import { ScreenMain } from "@/games/memeler/components/game/ScreenMain";
import { MemeDetails } from "@/games/memeler/components/meme/MemeDetails";
import { Picture } from "@/games/memeler/components/picture/Picture";
import { SwipeLine } from "@/games/memeler/components/swipe/SwipeLine";
import { useGameScreen } from "@/games/memeler/hooks/game/useGameScreen";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import type { Messages } from "@/games/memeler/i18n/messages";
import {
  ensureDailyDay,
  placeDailyMeme,
  dailyLineItems,
  dailyOpenEvent,
  dailyView,
} from "@/games/memeler/lib/games/dailyState";
import { isSlotCorrect, recordSlot } from "@/games/memeler/lib/line/timeline";
import { track } from "@/games/memeler/lib/services/analytics";

function dailyScoreText(t: Messages, hits: number, total: number) {
  return hits === total ? t.daily.perfect : t.daily.score(hits, total);
}

/**
 * Daily Five: start from a single year, then place five meme pictures one at a time.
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
  const feedback = last && !done ? <DailyFeedback meme={last} correct={lastCorrect} /> : null;
  const score = dailyScoreText(t, hits, total);
  const items = dailyLineItems(line);
  // While the picture glows, the line holds still with the meme just placed beside it,
  // so the player sees where it landed.
  const placing = !done || Boolean(swap);
  const at = recordSlot(Boolean(swap), lastAt, slot, line.length);

  const place = (where: number) => {
    if (!current || swap) {
      return;
    }
    const correct = isSlotCorrect(line, where, current.year);
    const lastMeme = turn + 1 === total;
    setSwap({ correct, kind: lastMeme ? "last" : "next", meme: current });
    track("meme_place", { mode: "daily_five", turn: turn + 1, correct });
    if (lastMeme) {
      const final = hits + (correct ? 1 : 0);
      track("game_complete", {
        mode: "daily_five",
        score: final,
        total,
        perfect: final === total,
      });
    }
    update((d) => placeDailyMeme(d, day, where));
    setSlot(null);
  };

  const swipeLine = (picture?: ReactNode) => (
    <SwipeLine
      items={items}
      slot={placing ? at : null}
      onSlot={setSlot}
      focus={Math.max(0, lastAt)}
      picture={picture}
      live={live}
      reveal={Boolean(swap)}
    />
  );

  return (
    <ScreenMain game="daily">
      <DailyHeader state={state} />

      <Announce>{done ? score : feedback}</Announce>
      <DailyFeedbackBox correct={lastCorrect} memeId={last?.id}>
        {feedback}
      </DailyFeedbackBox>

      {!done || swap ? (
        <Picture
          meme={current}
          next={next}
          seen={seen}
          onSeen={setSeen}
          label={done ? undefined : t.daily.deckLabel(turn + 1, total)}
          swap={swap}
          onSwapEnd={() => setSwap(null)}
          onZoom={() => track("picture_zoom", { mode: "daily_five", turn: turn + 1 })}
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
      <MemeDetails />
    </ScreenMain>
  );
}
