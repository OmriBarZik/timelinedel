"use client";

import type { ReactNode } from "react";
import { DailyFeedbackBox } from "@/games/memeler/components/daily/DailyFeedbackBox";
import { Announce } from "@/games/memeler/components/game/Announce";
import { KeyHints } from "@/games/memeler/components/game/KeyHints";
import { PlaceButton } from "@/games/memeler/components/game/PlaceButton";
import { ScreenMain } from "@/games/memeler/components/game/ScreenMain";
import { MarathonFeedback } from "@/games/memeler/components/marathon/MarathonFeedback";
import { MarathonHeader } from "@/games/memeler/components/marathon/MarathonHeader";
import { MarathonResult } from "@/games/memeler/components/marathon/MarathonResult";
import { MemeDetails } from "@/games/memeler/components/meme/MemeDetails";
import { Picture } from "@/games/memeler/components/picture/Picture";
import { SwipeLine } from "@/games/memeler/components/swipe/SwipeLine";
import { useMarathonScreen } from "@/games/memeler/hooks/game/useMarathonScreen";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import { dailyLineItems } from "@/games/memeler/lib/games/dailyState";
import {
  leaveFreeMarathon,
  marathonRun,
  newFreeSeed,
  placeMarathon,
  skipMarathon,
  startFreeMarathon,
} from "@/games/memeler/lib/games/marathonFree";
import {
  marathonEndText,
  marathonOutcome,
  marathonView,
} from "@/games/memeler/lib/games/marathonState";
import { recordSlot } from "@/games/memeler/lib/line/timeline";
import { track } from "@/games/memeler/lib/services/analytics";

/**
 * Marathon: place meme pictures on one growing line for as long as you can. Each wrong
 * placement costs a heart; when the last one goes, the day's score is final. After that,
 * "Play again" starts free-play runs with their own memes, which don't count.
 */
export function MarathonGame() {
  const { t } = useI18n();
  const { day, data, update, slot, setSlot, live, swap, setSwap, seen, setSeen } =
    useMarathonScreen();
  // The screen always prepares today, so this is only a type guard.
  const run = marathonRun(data, day);
  if (!run) {
    return null;
  }
  const { state, daily } = run;
  const free = daily !== null;

  const { done, line, turn, current, next, last, lastCorrect, hits, hearts, lastAt } = marathonView(
    day,
    state,
  );
  const feedback = last && !done ? <MarathonFeedback meme={last} correct={lastCorrect} /> : null;
  const { title, score } = marathonEndText(t, hearts, hits);
  const items = dailyLineItems(line);
  // While the picture glows, the line holds still with the meme just placed beside it.
  const placing = !done || Boolean(swap);
  const at = recordSlot(Boolean(swap), lastAt, slot, line.length);

  const place = (where: number) => {
    if (!current || swap) {
      return;
    }
    const { correct, ends, score: final } = marathonOutcome(day, state, where);
    setSwap({ correct, kind: ends ? "last" : "next", meme: current });
    track("meme_place", { mode: "marathon", turn: turn + 1, correct });
    if (ends) {
      track("game_complete", { mode: "marathon", score: final, free_play: free });
    }
    update((d) => placeMarathon(d, day, where));
    setSlot(null);
  };

  const playAgain = () => {
    const seed = newFreeSeed();
    update((d) => startFreeMarathon(d, day, seed));
    setSlot(null);
    track("play_again", { mode: "marathon" });
    window.scrollTo({ top: 0 });
  };

  const playDaily = () => {
    update(leaveFreeMarathon);
    setSlot(null);
    window.scrollTo({ top: 0 });
  };

  const skip = () => {
    update((d) => skipMarathon(d, day));
    track("meme_skip", { mode: "marathon" });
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
      browse
    />
  );

  return (
    <ScreenMain game="marathon">
      <MarathonHeader run={state} hearts={hearts} hits={hits} />

      <Announce>
        {done ? (
          <>
            {title} {score}
          </>
        ) : (
          feedback
        )}
      </Announce>
      <DailyFeedbackBox correct={lastCorrect} memeId={last?.id}>
        {feedback}
      </DailyFeedbackBox>

      {!done || swap ? (
        <Picture
          meme={current}
          next={next}
          seen={seen}
          onSeen={setSeen}
          label={done ? undefined : t.marathon.deckLabel(turn + 1)}
          onSkip={done ? undefined : skip}
          swap={swap}
          onSwapEnd={() => setSwap(null)}
          onZoom={() => track("picture_zoom", { mode: "marathon", turn: turn + 1 })}
          around={swipeLine}
        />
      ) : (
        swipeLine()
      )}

      {done ? (
        <MarathonResult
          run={run}
          stats={data.marathon.stats}
          title={title}
          score={score}
          hits={hits}
          onPlayAgain={playAgain}
          onPlayDaily={playDaily}
        />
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
