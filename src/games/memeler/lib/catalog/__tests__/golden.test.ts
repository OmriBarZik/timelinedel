import { expect, it } from "vitest";
import {
  anchorYearFor,
  marathonAnchorYearFor,
  marathonMemesFor,
  dailyMemesFor,
} from "@/games/memeler/lib/catalog/daily";
import { addDays } from "@/games/memeler/lib/catalog/dates";
import { hashString, mulberry32, seededShuffle } from "@/games/memeler/lib/catalog/random";

/**
 * Locks every player's past and future puzzles. If this snapshot changes, the seed
 * strings, the shuffle or the catalog order changed, and everyone's daily memes moved.
 * Only update it on purpose (e.g. after adding memes), never as part of a refactor.
 */

const days = Array.from({ length: 30 }, (_, i) => addDays("2026-10-20", i));

it("daily picks are stable", () => {
  const picks = days.map((day) => {
    const five = dailyMemesFor(day);
    const marathon = marathonMemesFor(day).slice(0, 10);
    return [
      day,
      five.map((s) => s.id).join(","),
      anchorYearFor(day),
      marathon.map((s) => s.id).join(","),
      marathonAnchorYearFor(day),
    ].join(" ");
  });
  expect(picks).toMatchSnapshot();
});

it("random: hashes with FNV-1a", () => {
  expect(hashString("")).toBe(0x811c9dc5);
  expect(hashString("a")).toBe(0xe40c292c);
  expect(hashString("daily:2026-11-01")).toMatchSnapshot();
});

it("random: is a deterministic PRNG in [0, 1)", () => {
  const a = mulberry32(42);
  const b = mulberry32(42);
  const seq = Array.from({ length: 5 }, () => a());
  expect(seq).toEqual(Array.from({ length: 5 }, () => b()));
  for (const x of seq) {
    expect(x >= 0 && x < 1).toBe(true);
  }
  expect(seq).toMatchSnapshot();
});

it("random: shuffles without losing or changing items", () => {
  const items = Array.from({ length: 20 }, (_, i) => i);
  const out = seededShuffle(items, "seed");
  expect(out).not.toBe(items);
  expect(out.toSorted((x, y) => x - y)).toEqual(items);
  expect(seededShuffle(items, "seed")).toEqual(out);
  expect(out).toMatchSnapshot();
});
