import { expect, it } from "vitest";
import { MESSAGES } from "@/games/spindle/i18n/messages";
import { marathonShareText, sortShareText } from "@/games/spindle/lib/games/share";
import type { MarathonDay, SortDay } from "@/games/spindle/lib/save/saveData";

const ORIGIN = "https://timelinedel.example";
const day = (correct: boolean[], languages?: SortDay["languages"]): SortDay => ({
  anchorYear: 1990,
  songIds: ["a", "b", "c", "d", "e"],
  placements: correct.map((c) => ({ slot: 0, correct: c })),
  languages,
});

it("formats a Daily Five result", () => {
  expect(sortShareText(MESSAGES.en, day([true, false, true, true, true]), ORIGIN)).toBe(
    `Spindle Daily Five 4/5\n🟩🟥🟩🟩🟩\n${ORIGIN}/spindle/sort`,
  );
  expect(sortShareText(MESSAGES.en, day([true, true, true, true, true], ["en"]), ORIGIN)).toBe(
    `Spindle Daily Five 5/5 · International songs only\n🟩🟩🟩🟩🟩\n${ORIGIN}/spindle/sort`,
  );
  // Both kinds on (or an old save without languages) adds no tag.
  expect(sortShareText(MESSAGES.en, day([], ["en", "he"]), ORIGIN)).toBe(
    `Spindle Daily Five 0/5\n\n${ORIGIN}/spindle/sort`,
  );
});

const marathon = (correct: boolean[], languages: MarathonDay["languages"]): MarathonDay => ({
  anchorYear: 1990,
  languages,
  placements: correct.map((c, i) => ({ songId: String(i), slot: 0, correct: c })),
  skipped: [],
});

it("formats a Marathon result, ten squares a row", () => {
  const twelve = [...Array.from({ length: 10 }, () => true), false, false];
  expect(
    marathonShareText(
      MESSAGES.en,
      marathon([true, false, true, false, false], ["en", "he"]),
      ORIGIN,
    ),
  ).toBe(`Spindle Marathon · 2 🎵\n🟩🟥🟩🟥🟥\n${ORIGIN}/spindle/marathon`);
  expect(marathonShareText(MESSAGES.en, marathon(twelve, ["he"]), ORIGIN)).toBe(
    `Spindle Marathon · 10 🎵 · Israeli songs only\n${"🟩".repeat(10)}\n🟥🟥\n${ORIGIN}/spindle/marathon`,
  );
  expect(
    marathonShareText(MESSAGES.he, marathon([false, false, false], ["en", "he"]), ORIGIN),
  ).toBe(`Spindle מרתון · 0 🎵\n🟥🟥🟥\n${ORIGIN}/spindle/marathon`);
});

it("formats a free-play Marathon as a challenge, without the day's number", () => {
  const free = {
    ...marathon([true, true, false], ["en", "he"]),
    day: "2026-11-02",
    seed: "s1s1s1s1s1",
  };
  expect(marathonShareText(MESSAGES.en, free, ORIGIN)).toBe(
    `Spindle Marathon · Free play · 2 🎵\n🟩🟩🟥\nSame songs. Can you beat my 2? 🎯\n${ORIGIN}/spindle/marathon?run=s1s1s1s1s1`,
  );
  const israeli = { ...free, languages: ["he" as const] };
  expect(marathonShareText(MESSAGES.he, israeli, ORIGIN)).toBe(
    `Spindle מרתון · משחק חופשי · 2 🎵 · רק שירים ישראליים\n🟩🟩🟥\nאותם שירים. תצליחו לעבור את ה־2 שלי? 🎯\n${ORIGIN}/spindle/marathon?run=s1s1s1s1s1&songs=he`,
  );
});
