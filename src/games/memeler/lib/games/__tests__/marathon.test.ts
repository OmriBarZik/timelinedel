import { expect, it } from "vitest";
import {
  marathonAnchorYearFor,
  marathonMemesFor,
  dailyMemesFor,
} from "@/games/memeler/lib/catalog/daily";
import { addDays } from "@/games/memeler/lib/catalog/dates";
import {
  ensureMarathonDay,
  MARATHON_HEARTS,
  marathonCurrent,
  marathonLine,
  marathonOpenEvent,
  marathonView,
  placeMarathonMeme,
  skipMarathonMeme,
} from "@/games/memeler/lib/games/marathonState";
import { correctSlot, isSlotCorrect } from "@/games/memeler/lib/line/timeline";
import type { SaveData } from "@/games/memeler/lib/save/saveData";
import { emptySave } from "@/games/memeler/lib/save/storage";

const DAY = "2026-11-01";

/** Place today's next meme right or wrong. */
function placeNext(d: SaveData, day: string, right: boolean): SaveData {
  const state = d.marathon.days[day]!;
  const meme = marathonCurrent(day, state)!;
  const line = marathonLine(state);
  const good = correctSlot(line, meme.year);
  const bad = [0, line.length].find((s) => !isSlotCorrect(line, s, meme.year))!;
  return placeMarathonMeme(d, day, right ? good : bad);
}

it("marathon picks: are the same for everyone, skip the Daily Five, and change daily", () => {
  const memes = marathonMemesFor(DAY).map((s) => s.id);
  expect(marathonMemesFor(DAY).map((s) => s.id)).toEqual(memes);
  const five = new Set(dailyMemesFor(DAY).map((s) => s.id));
  expect(memes.some((id) => five.has(id))).toBe(false);
  expect(new Set(memes).size).toBe(memes.length);
  expect(marathonMemesFor(addDays(DAY, 1)).map((s) => s.id)).not.toEqual(memes);
});

it("marathon picks: start from a year other than the first meme's", () => {
  for (let i = 0; i < 100; i++) {
    const day = addDays(DAY, i);
    expect(marathonAnchorYearFor(day)).not.toBe(marathonMemesFor(day)[0]!.year);
  }
});

it("marathon: starts with the starting year, full hearts and the first meme", () => {
  const d = ensureMarathonDay(emptySave(), DAY);
  const state = d.marathon.days[DAY]!;
  expect(marathonLine(state)).toEqual([{ kind: "anchor", year: marathonAnchorYearFor(DAY) }]);
  const view = marathonView(DAY, state);
  expect(view.hearts).toBe(MARATHON_HEARTS);
  expect(view.done).toBe(false);
  expect(view.current?.id).toBe(marathonMemesFor(DAY)[0]!.id);
  expect(ensureMarathonDay(d, DAY)).toBe(d);
});

it("marathon: keeps going on right answers and costs a heart for each wrong one", () => {
  let d = ensureMarathonDay(emptySave(), DAY);
  for (const right of [true, true, false, true, false]) {
    d = placeNext(d, DAY, right);
  }
  const state = d.marathon.days[DAY]!;
  const view = marathonView(DAY, state);
  expect(view).toMatchObject({ done: false, hits: 3, hearts: 1, turn: 5 });
  // Wrong memes still join the line at their real spot, so it stays in order.
  const years = marathonLine(state).map((c) => c.year);
  expect(years).toHaveLength(6);
  expect(years).toEqual(years.toSorted((a, b) => a - b));
  expect(d.marathon.stats.played).toBe(0);
});

it("marathon: ends on the third wrong answer and records the score", () => {
  let d = ensureMarathonDay(emptySave(), DAY);
  for (const right of [true, false, true, true, false, false]) {
    d = placeNext(d, DAY, right);
  }
  const state = d.marathon.days[DAY]!;
  expect(marathonView(DAY, state)).toMatchObject({ done: true, hits: 3, hearts: 0 });
  expect(marathonCurrent(DAY, state)).toBeUndefined();
  expect(placeMarathonMeme(d, DAY, 0)).toBe(d);
  expect(d.marathon.stats).toEqual({ played: 1, best: 3, totalHits: 3 });
  expect(marathonOpenEvent(d, DAY)).toEqual({ mode: "marathon", status: "done" });

  // The next day starts fresh, and the best score is kept.
  const next = addDays(DAY, 1);
  d = ensureMarathonDay(d, next);
  for (const right of [true, false, false, false]) {
    d = placeNext(d, next, right);
  }
  expect(d.marathon.stats).toEqual({ played: 2, best: 3, totalHits: 4 });
});

it("marathon: can skip a meme whose video won't play", () => {
  let d = ensureMarathonDay(emptySave(), DAY);
  const first = marathonCurrent(DAY, d.marathon.days[DAY]!)!;
  d = skipMarathonMeme(d, DAY);
  const state = d.marathon.days[DAY]!;
  expect(state.skipped).toEqual([first.id]);
  expect(marathonCurrent(DAY, state)!.id).toBe(marathonMemesFor(DAY)[1]!.id);
  expect(marathonView(DAY, state).hearts).toBe(MARATHON_HEARTS);
});

it("marathon: keeps a started day as it is", () => {
  const started = placeNext(ensureMarathonDay(emptySave(), DAY), DAY, true);
  expect(ensureMarathonDay(started, DAY)).toBe(started);
  expect(marathonOpenEvent(started, DAY)).toEqual({ mode: "marathon", status: "in_progress" });
});
