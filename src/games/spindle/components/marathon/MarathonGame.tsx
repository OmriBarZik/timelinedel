"use client";

import type { ReactNode } from "react";
import { Deck } from "@/games/spindle/components/deck/Deck";
import { KeyHints } from "@/games/spindle/components/game/KeyHints";
import { PlaceButton } from "@/games/spindle/components/game/PlaceButton";
import { ScreenMain } from "@/games/spindle/components/game/ScreenMain";
import { MarathonFeedback } from "@/games/spindle/components/marathon/MarathonFeedback";
import { MarathonHeader } from "@/games/spindle/components/marathon/MarathonHeader";
import { MarathonResult } from "@/games/spindle/components/marathon/MarathonResult";
import { SortFeedbackBox } from "@/games/spindle/components/sort/SortFeedbackBox";
import { SwipeLine } from "@/games/spindle/components/swipe/SwipeLine";
import { useDropRecordFlight } from "@/games/spindle/hooks/game/recordFlight";
import { useMarathonScreen } from "@/games/spindle/hooks/game/useMarathonScreen";
import { useI18n } from "@/games/spindle/i18n/I18nProvider";
import type { Genre } from "@/games/spindle/lib/catalog/genres";
import {
  leaveFreeMarathon,
  marathonRun,
  newFreeSeed,
  placeMarathon,
  skipMarathon,
  startFreeMarathon,
} from "@/games/spindle/lib/games/marathonFree";
import {
  marathonEndText,
  marathonOutcome,
  marathonView,
} from "@/games/spindle/lib/games/marathonState";
import { sortLineItems } from "@/games/spindle/lib/games/sortState";
import { recordSlot } from "@/games/spindle/lib/line/timeline";
import { track } from "@/games/spindle/lib/services/analytics";
import { hasHeard } from "@/games/spindle/lib/services/player";
import { Announce } from "@/shared/components/game/Announce";

/**
 * Marathon: place songs on one growing line for as long as you can. Each wrong
 * placement costs a heart; when the last one goes, the day's score is final. After that,
 * "Play again" starts free-play runs with their own songs, which don't count. On a genre's
 * page (`genre`), it plays that genre's runs instead, which also don't count.
 */
export function MarathonGame({ genre }: { genre?: Genre }) {
  const { t } = useI18n();
  const { day, data, update, player, slot, setSlot, live, swap, setSwap } =
    useMarathonScreen(genre);
  // A finished day has no Deck to land on, so let the home record fade away.
  useDropRecordFlight();

  // The screen always prepares today, so this is only a type guard.
  const run = marathonRun(data, day, genre);
  if (!run) {
    return null;
  }
  const { state, daily } = run;
  const free = daily !== null;

  const { done, line, turn, current, last, lastCorrect, hits, hearts, lastAt } = marathonView(
    day,
    state,
  );
  const feedback = last && !done ? <MarathonFeedback song={last} correct={lastCorrect} /> : null;
  const { title, score } = marathonEndText(t, hearts, hits);
  const items = sortLineItems(line);
  // While the record glows, the line holds still with the song just placed beside it.
  const placing = !done || Boolean(swap);
  const at = recordSlot(Boolean(swap), lastAt, slot, line.length);

  const place = (where: number) => {
    if (!current || swap) {
      return;
    }
    player.stop();
    const { correct, ends, score: final } = marathonOutcome(day, state, where);
    setSwap({ correct, kind: ends ? "last" : "next" });
    track("song_place", { mode: "marathon", turn: turn + 1, correct });
    if (ends) {
      track("game_complete", { mode: "marathon", score: final, free_play: free });
    }
    update((d) => placeMarathon(d, day, where, genre));
    setSlot(null);
  };

  const playAgain = () => {
    const seed = newFreeSeed();
    update((d) => startFreeMarathon(d, day, seed, genre));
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
    update((d) => skipMarathon(d, day, genre));
    track("song_skip", { mode: "marathon" });
  };

  const swipeLine = (record?: ReactNode) => (
    <SwipeLine
      items={items}
      slot={placing ? at : null}
      onSlot={setSlot}
      focus={Math.max(0, lastAt)}
      record={record}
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
      {feedback ? <SortFeedbackBox correct={lastCorrect}>{feedback}</SortFeedbackBox> : null}

      {!done || swap ? (
        <Deck
          player={player}
          videoId={current?.youtubeId ?? null}
          start={current?.start}
          label={done ? undefined : t.marathon.deckLabel(turn + 1)}
          onSkip={done ? undefined : skip}
          onPlay={() => track("song_play", { mode: "marathon", turn: turn + 1 })}
          swap={swap}
          onSwapEnd={() => setSwap(null)}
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
            heard={hasHeard(player, current)}
            onPlace={place}
          />
          <KeyHints />
        </>
      )}
    </ScreenMain>
  );
}
