import { expect, it } from "vitest";
import { MESSAGES } from "@/games/memeler/i18n/messages";
import { marathonShareText, dailyShareText } from "@/games/memeler/lib/games/share";
import type { MarathonDay, DailyDay } from "@/games/memeler/lib/save/saveData";

const ORIGIN = "https://timelinedel.example";
const day = (correct: boolean[]): DailyDay => ({
  anchorYear: 2010,
  memeIds: ["a", "b", "c", "d", "e"],
  placements: correct.map((c) => ({ slot: 0, correct: c })),
});

it("formats a Daily Five result", () => {
  expect(dailyShareText(MESSAGES.en, day([true, false, true, true, true]), ORIGIN)).toBe(
    `Memeler Daily Five 4/5\n🟩🟥🟩🟩🟩\n${ORIGIN}/memeler/daily`,
  );
  expect(dailyShareText(MESSAGES.en, day([]), ORIGIN)).toBe(
    `Memeler Daily Five 0/5\n\n${ORIGIN}/memeler/daily`,
  );
});

const marathon = (correct: boolean[]): MarathonDay => ({
  anchorYear: 2010,
  placements: correct.map((c, i) => ({ memeId: String(i), slot: 0, correct: c })),
  skipped: [],
});

it("formats a Marathon result, ten squares a row", () => {
  const twelve = [...Array.from({ length: 10 }, () => true), false, false];
  expect(marathonShareText(MESSAGES.en, marathon([true, false, true, false, false]), ORIGIN)).toBe(
    `Memeler Marathon · 2 🐸\n🟩🟥🟩🟥🟥\n${ORIGIN}/memeler/marathon`,
  );
  expect(marathonShareText(MESSAGES.en, marathon(twelve), ORIGIN)).toBe(
    `Memeler Marathon · 10 🐸\n${"🟩".repeat(10)}\n🟥🟥\n${ORIGIN}/memeler/marathon`,
  );
  expect(marathonShareText(MESSAGES.he, marathon([false, false, false]), ORIGIN)).toBe(
    `Memeler מרתון · 0 🐸\n🟥🟥🟥\n${ORIGIN}/memeler/marathon`,
  );
});

it("formats a free-play Marathon as a challenge, without the day's number", () => {
  const free = { ...marathon([true, true, false]), day: "2026-11-02", seed: "s1s1s1s1s1" };
  expect(marathonShareText(MESSAGES.en, free, ORIGIN)).toBe(
    `Memeler Marathon · Free play · 2 🐸\n🟩🟩🟥\nSame memes. Can you beat my 2? 🎯\n${ORIGIN}/memeler/marathon?run=s1s1s1s1s1`,
  );
  expect(marathonShareText(MESSAGES.he, free, ORIGIN)).toBe(
    `Memeler מרתון · משחק חופשי · 2 🐸\n🟩🟩🟥\nאותם ממים. תצליחו לעבור את ה־2 שלי? 🎯\n${ORIGIN}/memeler/marathon?run=s1s1s1s1s1`,
  );
});
