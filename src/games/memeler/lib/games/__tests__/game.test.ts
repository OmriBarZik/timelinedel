import { expect, it } from "vitest";
import { MESSAGES } from "@/games/memeler/i18n/messages";
import { anchorYearFor, marathonMemesFor, dailyMemesFor } from "@/games/memeler/lib/catalog/daily";
import { addDays } from "@/games/memeler/lib/catalog/dates";
import { getMeme, MEMES } from "@/games/memeler/lib/catalog/memes";
import {
  ensureDailyDay,
  placeDailyMeme,
  dailyDayDone,
  dailyLine,
} from "@/games/memeler/lib/games/dailyState";
import { ensureMarathonDay, marathonCurrent } from "@/games/memeler/lib/games/marathonState";
import { correctSlot, isSlotCorrect, slotLabel } from "@/games/memeler/lib/line/timeline";
import type { SaveData } from "@/games/memeler/lib/save/saveData";
import { emptySave } from "@/games/memeler/lib/save/storage";

const DAY = "2026-11-01";

it("catalog: has unique, well-formed entries", () => {
  const ids = new Set(MEMES.map((f) => f.id));
  expect(ids.size).toBe(MEMES.length);
  for (const f of MEMES) {
    expect(f.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(getMeme(f.id)).toBe(f);
    expect(f.year).toBeGreaterThan(1900);
    expect(f.year).toBeLessThanOrEqual(new Date().getFullYear());
    expect(f.title && f.about).toBeTruthy();
    expect(f.kym).toMatch(/^[a-z0-9%-]+$/i);
    expect(f.picture).toMatch(/^https:\/\/i\.kym-cdn\.com\//);
  }
});

it("daily selection: is deterministic and picks 5 distinct years", () => {
  const a = dailyMemesFor(DAY);
  expect(a.map((s) => s.id)).toEqual(dailyMemesFor(DAY).map((s) => s.id));
  expect(new Set(a.map((s) => s.year)).size).toBe(5);
  expect(dailyMemesFor(addDays(DAY, 1)).map((s) => s.id)).not.toEqual(a.map((s) => s.id));
});

it("daily selection: picks an anchor year different from the five memes", () => {
  for (let i = 0; i < 100; i++) {
    const day = addDays(DAY, i);
    const years = dailyMemesFor(day).map((s) => s.year);
    expect(years).not.toContain(anchorYearFor(day));
  }
});

const cards = [{ year: 1994 }, { year: 1997 }, { year: 2000 }];
it("timeline slots: validates placement with ties allowed", () => {
  expect(isSlotCorrect(cards, 0, 1990)).toBe(true);
  expect(isSlotCorrect(cards, 2, 1998)).toBe(true);
  expect(isSlotCorrect(cards, 3, 2010)).toBe(true);
  expect(isSlotCorrect(cards, 1, 1997)).toBe(true);
  expect(isSlotCorrect(cards, 2, 1997)).toBe(true);
  expect(isSlotCorrect(cards, 0, 1998)).toBe(false);
  expect(correctSlot(cards, 1998)).toBe(2);
});
it("timeline slots: labels slots", () => {
  const en = MESSAGES.en.slots;
  expect(slotLabel([], 0, en)).toBe("Anywhere");
  expect(slotLabel(cards, 0, en)).toBe("Before 1994");
  expect(slotLabel(cards, 2, en)).toBe("1997 – 2000");
  expect(slotLabel(cards, 3, en)).toBe("After 2000");
  expect(slotLabel([{ year: 1997 }, { year: 1997 }], 1, en)).toBe("In 1997");
});

function playDay(d: SaveData, day: string, rightFor: (i: number) => boolean): SaveData {
  d = ensureDailyDay(d, day);
  for (let i = 0; i < 5; i++) {
    const state = d.daily.days[day]!;
    const line = dailyLine(state);
    const meme = getMeme(state.memeIds[i])!;
    const right = correctSlot(line, meme.year);
    const wrong = right === 0 ? line.length : 0;
    d = placeDailyMeme(d, day, rightFor(i) ? right : wrong);
  }
  return d;
}

it("daily five: starts with only the anchor year", () => {
  const d = ensureDailyDay(emptySave(), DAY);
  expect(dailyLine(d.daily.days[DAY]!)).toEqual([{ kind: "anchor", year: anchorYearFor(DAY) }]);
});

it("daily five: scores a perfect day and tracks streaks", () => {
  let d = playDay(emptySave(), DAY, () => true);
  d = playDay(d, addDays(DAY, 1), () => true);
  expect(d.daily.days[DAY]!.placements.every((p) => p.correct)).toBe(true);
  expect(d.daily.stats.streak).toBe(2);
  expect(d.daily.stats.perfect).toBe(2);
  expect(d.daily.stats.played).toBe(2);
});

it("daily five: keeps the line in order even after wrong placements", () => {
  const d = playDay(emptySave(), DAY, (i) => i % 2 === 0);
  const state = d.daily.days[DAY]!;
  expect(dailyDayDone(state)).toBe(true);
  expect(state.placements.map((p) => p.correct)).toEqual([true, false, true, false, true]);
  const years = dailyLine(state).map((c) => c.year);
  expect(years).toHaveLength(6);
  expect(years).toEqual(years.toSorted((a, b) => a - b));
  expect(d.daily.stats.streak).toBe(0);
  expect(d.daily.stats.distribution[3]).toBe(1);
});

it("daily five: picks a saved day again when its memes are no longer in the catalog", () => {
  const d = ensureDailyDay(emptySave(), DAY);
  const stale = { ...d.daily.days[DAY]!, memeIds: ["gone-1", "gone-2"], placements: [] };
  const broken: SaveData = { ...d, daily: { ...d.daily, days: { [DAY]: stale } } };
  const fixed = ensureDailyDay(broken, DAY);
  expect(fixed.daily.days[DAY]!.memeIds).toEqual(dailyMemesFor(DAY).map((f) => f.id));
});

it("daily five: ignores placements after the day is done", () => {
  const d = playDay(emptySave(), DAY, () => true);
  expect(placeDailyMeme(d, DAY, 0)).toBe(d);
});

const days = Array.from({ length: 365 }, (_, i) => addDays(DAY, i));

it("daily five: is the same puzzle for everyone", () => {
  const d = ensureDailyDay(emptySave(), DAY);
  expect(d.daily.days[DAY]!.memeIds).toEqual(dailyMemesFor(DAY).map((s) => s.id));
  expect(d.daily.days[DAY]!.anchorYear).toBe(anchorYearFor(DAY));
});

it("marathon: plays the whole catalog without the day's five", () => {
  for (const day of days.slice(0, 20)) {
    const five = new Set(dailyMemesFor(day).map((s) => s.id));
    const run = marathonMemesFor(day);
    expect(run).toHaveLength(MEMES.length - 5);
    expect(run.some((m) => five.has(m.id))).toBe(false);
    const d = ensureMarathonDay(emptySave(), day);
    expect(marathonCurrent(day, d.marathon.days[day]!)).toBe(run[0]);
  }
});

it("daily selection: picks five different memes", () => {
  const ids = new Set(dailyMemesFor(DAY).map((s) => s.id));
  expect(ids.size).toBe(5);
});
