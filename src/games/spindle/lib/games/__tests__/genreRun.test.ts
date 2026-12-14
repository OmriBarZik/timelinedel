import { expect, it } from "vitest";
import { MESSAGES } from "@/games/spindle/i18n/messages";
import { marathonFreeSongsFor } from "@/games/spindle/lib/catalog/daily";
import type { Genre } from "@/games/spindle/lib/catalog/genres";
import { getSong } from "@/games/spindle/lib/catalog/songs";
import {
  challengePath,
  genrePath,
  marathonRun,
  parseChallenge,
  placeMarathon,
  startChallenge,
  startFreeMarathon,
  startGenre,
} from "@/games/spindle/lib/games/marathonFree";
import {
  ensureMarathonDay,
  marathonCurrent,
  marathonLine,
} from "@/games/spindle/lib/games/marathonState";
import { marathonShareText } from "@/games/spindle/lib/games/share";
import { correctSlot, isSlotCorrect } from "@/games/spindle/lib/line/timeline";
import type { MarathonFreeRun, SaveData } from "@/games/spindle/lib/save/saveData";
import { emptySave, setSongLanguage } from "@/games/spindle/lib/save/storage";

const DAY = "2026-11-01";
const SEED = "abc123xyz0";

function fresh(): SaveData {
  return ensureMarathonDay(emptySave(), DAY);
}

/** Place the next song of the run on the page of `genre` right or wrong. */
function placeNext(d: SaveData, genre: Genre, right: boolean): SaveData {
  const { state } = marathonRun(d, DAY, genre)!;
  const song = marathonCurrent(DAY, state)!;
  const line = marathonLine(state);
  const bad = [0, line.length].find((s) => !isSlotCorrect(line, s, song.year))!;
  return placeMarathon(d, DAY, right ? correctSlot(line, song.year) : bad, genre);
}

it("genre run: starts at once, before the day's run, with only that genre's songs", () => {
  const d = startGenre(fresh(), DAY, "metal", SEED);
  const run = marathonRun(d, DAY, "metal")!;
  expect(run.state).toMatchObject({ seed: SEED, genre: "metal", placements: [] });
  expect(run.dailyDone).toBe(false);
  const songs = marathonFreeSongsFor(SEED, ["en", "he"], "metal");
  expect(songs.length).toBeGreaterThanOrEqual(30);
  expect(songs.every((s) => s.categories.includes("metal"))).toBe(true);
  expect(marathonCurrent(DAY, run.state)?.id).toBe(songs[0]!.id);
  // Its own shuffle: not the same order as a free-play run of the whole catalog.
  expect(songs.map((s) => s.id)).not.toEqual(
    marathonFreeSongsFor(SEED)
      .slice(0, songs.length)
      .map((s) => s.id),
  );
});

it("genre run: every placed song is of the genre, and it never touches the daily run", () => {
  let d = startGenre(fresh(), DAY, "jazz", SEED);
  for (const right of [true, true, false, true, false, false]) {
    d = placeNext(d, "jazz", right);
  }
  const run = d.marathon.free!;
  expect(run.placements).toHaveLength(6);
  expect(run.placements.every((p) => getSong(p.songId)?.categories.includes("jazz"))).toBe(true);
  expect(marathonCurrent(DAY, run)).toBeUndefined();
  expect(d.marathon.days[DAY]!.placements).toEqual([]);
  expect(d.marathon.stats).toEqual(emptySave().marathon.stats);
  // "Play again" keeps the genre, even before the day's run.
  const again = startFreeMarathon(d, DAY, "other12345", run.genre);
  expect(again.marathon.free).toMatchObject({ genre: "jazz", seed: "other12345", placements: [] });
});

it("genre run: going back in carries on with a run of the same genre, a new genre starts over", () => {
  let d = startGenre(fresh(), DAY, "rock", SEED);
  d = placeNext(d, "rock", true);
  expect(startGenre(d, DAY, "rock", "other12345")).toBe(d);
  expect(startGenre(d, DAY, undefined, "other12345")).toBe(d);
  expect(startGenre(d, DAY, "pop", "other12345").marathon.free).toMatchObject({
    genre: "pop",
    seed: "other12345",
    placements: [],
  });
});

it("genre run: going back in after it ended shows how it ended, until Play again", () => {
  let d = startGenre(fresh(), DAY, "rock", SEED);
  for (const right of [false, false, false]) {
    d = placeNext(d, "rock", right);
  }
  expect(marathonCurrent(DAY, d.marathon.free!)).toBeUndefined();
  expect(startGenre(d, DAY, "rock", "other12345")).toBe(d);
});

it("genre run: each run shows on its own genre's page only; the plain Marathon has no genre", () => {
  const d = startGenre(fresh(), DAY, "metal", SEED);
  expect(marathonRun(d, DAY, "metal")!.state).toBe(d.marathon.free);
  expect(marathonRun(d, DAY)!.state).toBe(d.marathon.days[DAY]);
  expect(marathonRun(d, DAY, "pop")!.state).toBe(d.marathon.days[DAY]);
  // A move on the plain Marathon goes to the day's run, not the genre's.
  const placed = placeMarathon(d, DAY, 0);
  expect(placed.marathon.free).toBe(d.marathon.free);
  expect(placed.marathon.days[DAY]!.placements).toHaveLength(1);
});

it("genre run: a genre with no songs in the chosen languages plays all of its songs", () => {
  const israeliOnly = setSongLanguage(emptySave(), "en", false);
  const d = startGenre(ensureMarathonDay(israeliOnly, DAY), DAY, "disney", SEED);
  const run = d.marathon.free!;
  expect(run.languages).toEqual(["he"]);
  expect(marathonCurrent(DAY, run)?.categories).toContain("disney");
});

it("genre run: each genre has its own page, and a friend gets the same songs on it", () => {
  expect(genrePath("oldschool")).toBe("/marathon/oldschool");

  const run = startGenre(fresh(), DAY, "metal", SEED).marathon.free!;
  expect(challengePath(run)).toBe(`/marathon/metal?run=${SEED}`);
  const challenge = parseChallenge(`?run=${SEED}`, "metal");
  expect(challenge).toEqual({ seed: SEED, languages: ["en", "he"], genre: "metal" });
  const friend = startChallenge(fresh(), DAY, challenge).marathon.free!;
  expect(friend).toMatchObject({ shared: true, genre: "metal", anchorYear: run.anchorYear });
  expect(marathonCurrent(DAY, friend)?.id).toBe(marathonCurrent(DAY, run)?.id);
});

it("genre run: shares with its genre's name and its challenge link", () => {
  const d = placeNext(startGenre(fresh(), DAY, "metal", SEED), "metal", true);
  const text = marathonShareText(MESSAGES.en, d.marathon.free!, "https://timelinedel.test");
  expect(text).toBe(
    `Spindle · Metal · 1 🎵\n🟩\nSame songs. Can you beat my 1? 🎯\nhttps://timelinedel.test/spindle/marathon/metal?run=${SEED}`,
  );
});

it("genre run: a hand-edited save with an unknown genre is ignored", () => {
  const d = startGenre(fresh(), DAY, "metal", SEED);
  const broken = { ...d.marathon.free!, genre: "<b>polka</b>" } as unknown as MarathonFreeRun;
  const edited = { ...d, marathon: { ...d.marathon, free: broken } };
  for (const genre of [undefined, "metal"] as const) {
    expect(marathonRun(edited, DAY, genre)!.state).toBe(edited.marathon.days[DAY]);
  }
});
